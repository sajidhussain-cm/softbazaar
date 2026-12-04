// SoftBazaar test suite — catalog integrity.
// Run: npm test
// Verifies: unique slugs, valid categories, required fields on every entry,
// license vocabulary, https official download URLs, plausible accent colors,
// and — critically — that every entry's download link PASSED the link
// verification run recorded in catalog-parts/verification.json.
import { readFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(root, "lib/catalog-data.json"), "utf8"));
const verification = JSON.parse(readFileSync(path.join(root, "catalog-parts/verification.json"), "utf8"));
const iconManifest = JSON.parse(readFileSync(path.join(root, "catalog-parts/icon-manifest.json"), "utf8"));
const { CATEGORIES } = await import("../lib/categories.js");

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) pass++;
  else { fail++; failures.push(`${name}${detail ? `: ${detail}` : ""}`); }
}

const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
const LICENSES = new Set(["Open Source", "Free", "Free version", "Paid", "Paid · Free Trial"]);
const REQUIRED = ["name", "slug", "category", "tagline", "description", "features", "license", "platforms", "developer", "downloadUrl", "accentColor"];

check("catalog has at least 150 entries", catalog.length >= 150, `got ${catalog.length}`);
check("every category has at least 8 entries",
  CATEGORIES.every((c) => catalog.filter((e) => e.category === c.slug).length >= 8));

const seen = new Set();
for (const e of catalog) {
  const id = e.slug || e.name || "?";
  for (const f of REQUIRED) {
    const v = e[f];
    check(`${id} has ${f}`, Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim().length > 0);
  }
  check(`${id} slug unique`, !seen.has(e.slug));
  seen.add(e.slug);
  check(`${id} slug is kebab-case`, /^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug || ""));
  check(`${id} category valid`, categorySlugs.has(e.category));
  check(`${id} license valid`, LICENSES.has(e.license));
  check(`${id} features 3–5`, Array.isArray(e.features) && e.features.length >= 3 && e.features.length <= 5);
  check(`${id} description 2+ sentences`, typeof e.description === "string" && e.description.split(". ").length >= 2);
  check(`${id} accentColor is hex`, /^#[0-9a-fA-F]{6}$/.test(e.accentColor || ""));
  // Platform honesty (expansion, 2026-12-04): PC titles must run on
  // Windows; the new shelves must declare the platform they actually
  // live on — an Android app may not claim Windows, and vice versa.
  const PLATFORM_BY_CATEGORY = {
    "android-apps": "Android",
    "android-games": "Android",
    "browser-extensions": null, // Chrome or Firefox, per listing
  };
  if (e.category === "browser-extensions") {
    check(`${id} platforms name a browser`,
      Array.isArray(e.platforms) && (e.platforms.includes("Chrome") || e.platforms.includes("Firefox")));
  } else if (PLATFORM_BY_CATEGORY[e.category]) {
    check(`${id} platforms include ${PLATFORM_BY_CATEGORY[e.category]}`,
      Array.isArray(e.platforms) && e.platforms.includes(PLATFORM_BY_CATEGORY[e.category]));
  } else {
    check(`${id} platforms include Windows`, Array.isArray(e.platforms) && e.platforms.includes("Windows"));
  }
  let urlOk = false;
  try { urlOk = new URL(e.downloadUrl).protocol === "https:"; } catch { /* stays false */ }
  check(`${id} downloadUrl is https URL`, urlOk);
  // The legal line, enforced as a test: no known pirate/filelocker hosts.
  const host = (() => { try { return new URL(e.downloadUrl).hostname; } catch { return ""; } })();
  check(`${id} download host is not a filelocker`,
    !/(uptobox|rapidgator|nitroflare|turbobit|mediafire|filehippo|softonic|download\.cnet|uptodown|filehorse|softpedia)/i.test(host), host);
  const v = verification[e.slug];
  check(`${id} link verified`, !!v && v.pass === true, v ? `status ${v.status}` : "missing from verification log");
}

const featured = catalog.filter((e) => e.featured);
check("featured count between 10 and 18", featured.length >= 10 && featured.length <= 18, `got ${featured.length}`);

// ── Icon manifest (v2): every entry has a record; shipped icon files
// exist, are the type the manifest claims, and match its dimensions.
// Real icons must cover at least 85% of the catalog. Documented size
// exception: treesize-free's genuine vendor icon ships at 80px.
const ICON_SIZE_EXCEPTIONS = { "treesize-free": 80 };
let iconCount = 0;
for (const e of catalog) {
  const rec = iconManifest[e.slug];
  check(`icon record exists: ${e.slug}`, !!rec);
  if (!rec) continue;
  if (!rec.file) {
    check(`icon fallback is honest (unverified): ${e.slug}`, rec.verified === false);
    continue;
  }
  iconCount++;
  const filePath = path.join(root, "public", rec.file.replace(/^\//, ""));
  check(`icon file exists: ${e.slug}`, existsSync(filePath));
  if (!existsSync(filePath)) continue;
  const bytes = readFileSync(filePath);
  if (rec.file.endsWith(".svg")) {
    check(`icon is a real svg: ${e.slug}`, bytes.toString("utf8").includes("<svg") && rec.width === "svg");
  } else {
    const isPng = bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50;
    check(`icon raster is png: ${e.slug}`, isPng);
    if (isPng) {
      const w = bytes.readUInt32BE(16);
      const h = bytes.readUInt32BE(20);
      check(`icon dims match manifest: ${e.slug}`, w === rec.width && h === rec.height);
      const minOk = ICON_SIZE_EXCEPTIONS[e.slug] ?? 96;
      check(`icon large enough: ${e.slug}`, Math.min(w, h) >= minOk);
    }
  }
}
check("real icons cover at least 85% of the catalog", iconCount / catalog.length >= 0.85, `got ${iconCount}/${catalog.length}`);
for (const slug of Object.keys(iconManifest)) {
  check(`icon manifest has no orphan record: ${slug}`, catalog.some((e) => e.slug === slug));
}

// ── Release guards (v3 sky wash + owner fixes) ─────────────────────────
// Cheap source-level promises this release makes; the browser pass in
// tests/e2e-sky.py verifies them live.
const srcOf = (p) => readFileSync(path.join(root, p), "utf8");
check("settings default adsensePublisherId is empty",
  srcOf("lib/settings.js").includes('adsensePublisherId: ""'));
check("ad slot renders nothing without a publisher ID",
  srcOf("components/AdSlot.js").includes("if (!publisherId) return null"));
check("header renders no search box",
  !srcOf("components/Header.js").includes("SearchBox") &&
  !srcOf("app/globals.css").includes(".header-search"));
check("chip rail derives its active chip from usePathname",
  srcOf("components/ChipRail.js").includes("usePathname"));
const lwSvg = srcOf("public/icons/lightworks.svg");
check("lightworks icon has no colour-scheme switch or inverted glyph",
  !lwSvg.includes("prefers-color-scheme") &&
  !lwSvg.includes('fill="white"') &&
  !lwSvg.includes("fill:white") &&
  lwSvg.includes('viewBox="0 0 320 320"'));
check("homepage promise band carries the untouched-file claim",
  srcOf("app/(store)/page.js").includes("never hosts, repackages or bundles files"));

// ── Release guards (paid catalogue, 2026-12-02) ──────────────────────
// The store now carries honestly-labelled paid titles next to the free
// ones. These guards keep the two promises: paid entries exist and are
// labelled paid, and no surface claims the catalogue is free-only.
const paid = catalog.filter((e) => e.license === "Paid" || e.license === "Paid · Free Trial");
// Games sections (2026-12-04): the 22-title promise covers paid
// SOFTWARE; paid games are counted separately in the games guards.
const paidSoftware = paid.filter((e) => e.category !== "pc-games" && e.category !== "android-games");
check("catalog carries exactly 71 paid software titles", paidSoftware.length === 71, `got ${paidSoftware.length}`);
check("every paid title's download is the maker's official host",
  paid.every((e) => !/(uptobox|rapidgator|nitroflare|turbobit|mediafire)/i.test(e.downloadUrl)));
for (const slug of ["microsoft-365", "adobe-photoshop"]) {
  const e = catalog.find((x) => x.slug === slug);
  check(`${slug} is listed and featured`, !!e && e.featured === true);
}
check("paid badges get their own classes in SoftwareCard",
  srcOf("components/SoftwareCard.js").includes('"badge paid"') &&
  srcOf("components/SoftwareCard.js").includes('"badge trial"'));
// ── Badges pass (owner, 2026-12-04; corrected the same day) ──
// Every licence badge keeps its original styling; the ONLY change is
// that the label whose text is exactly "Free" prints its text in
// green — the .freetext rule sets colour and nothing else (no fill).
// Titles in the newly-added set carry the NEW pill.
check("only the exact-Free label gets green text, with no fill anywhere",
  srcOf("components/SoftwareCard.js").includes('"badge freetext"') &&
  !srcOf("components/SoftwareCard.js").includes('"badge free"') &&
  /\.badge\.freetext \{ color: var\(--good\); \}/.test(srcOf("app/globals.css")) &&
  /\.badge\.oss \{ background: #e7f3ea; color: var\(--good\); \}/.test(srcOf("app/globals.css")) &&
  /\.badge\.freever \{ background: var\(--tang-wash\); color: var\(--tang-deep\); \}/.test(srcOf("app/globals.css")) &&
  !/\.badge\.free \{/.test(srcOf("app/globals.css")));
check("NEW badge rides only on the newly-added set",
  srcOf("lib/software.js").includes("export function pickNewlyAdded") &&
  srcOf("lib/software.js").includes("isNew: fresh.has(e.slug)") &&
  srcOf("components/SoftwareCard.js").includes("entry.isNew ? <NewBadge />") &&
  srcOf("app/(store)/software/[slug]/page.js").includes("entry.isNew ? <NewBadge />") &&
  srcOf("app/globals.css").includes(".badge-new") &&
  srcOf("app/globals.css").includes("@keyframes badge-shine"));
check("detail page never hardcodes a Free price",
  !srcOf("app/(store)/software/[slug]/page.js").includes("<dd>Free</dd>"));
const freeOnlySurfaces = [
  "app/(store)/page.js",
  "app/(store)/about/page.js",
  "app/(store)/contact/page.js",
  "app/(store)/terms/page.js",
  "lib/site.js",
  "lib/categories.js",
];
for (const p of freeOnlySurfaces) {
  check(`no free-only claim left in ${p}`, !/genuinely free/i.test(srcOf(p)));
}

// ── Release guards (sticky rail + borderless trending, 2026-12-02) ───
// Owner fixes: the brand header scrolls away and only the chip rail
// stays pinned; the trending row has no white panel around it.
const gcss = srcOf("app/globals.css");
check("site header is not sticky",
  !/\.site-header \{[^}]*position:\s*sticky/.test(gcss));
check("chip rail is the sticky element, solid background",
  /\.chip-rail \{[^}]*position:\s*sticky/.test(gcss) &&
  /\.chip-rail \{[^}]*background:\s*#eef6fd/.test(gcss));
check("chip rail renders outside the header",
  srcOf("app/(store)/layout.js").includes("<ChipRail />") &&
  !srcOf("components/Header.js").includes("ChipRail"));
check("anchor targets clear the sticky rail",
  /main \[id\] \{[^}]*scroll-margin-top: 84px/.test(gcss));
check("trending strip has no panel",
  !srcOf("app/(store)/page.js").includes("wall-panel") && !gcss.includes(".wall-panel"));

// ── Release guards (owner section picks T5 + F2 + shelves, 2026-12-02) ──
// Trending is the Ticker Tape (restored 2026-12-04 at the owner's
// word after the static chart briefly replaced it), Featured is the
// Pick Rail, and the homepage category-tile band is gone — the chip
// rail is the category index and carries the #categories anchor.
const homeSrc = srcOf("app/(store)/page.js");
const tapeSrc = srcOf("components/TrendingTape.js");
check("trending renders as the T5 ticker tape on both storefronts",
  homeSrc.includes("<TrendingTape") &&
  tapeSrc.includes('className="tape-strip"') && tapeSrc.includes('className="tick"') &&
  tapeSrc.includes('className="tick-name"') && tapeSrc.includes('className="tick-dot"') &&
  srcOf("app/(store)/android/page.js").includes("<TrendingTape") &&
  srcOf("app/(store)/android/page.js").includes("getTrendingAndroid(5)"));
check("ticker tape CSS: double rules, 38px tiles, 46s loop",
  gcss.includes(".tape-strip") && gcss.includes("3px double") &&
  gcss.includes(".tape-track") && gcss.includes("46s") &&
  /\.tick \.tile\.sm \{[^}]*width: 38px/.test(gcss));
check("the static trending chart is gone",
  !homeSrc.includes("TrendingChart") && !gcss.includes(".trend-chart") &&
  !gcss.includes(".trend-rank"));
check("old marquee classes are gone",
  !gcss.includes(".mq-tile") && !gcss.includes(".marquee {") && !homeSrc.includes("mq-tile"));
check("featured renders as the F2 pick rail",
  homeSrc.includes("<PickRail") && homeSrc.includes('className="pick"') &&
  srcOf("components/PickRail.js").includes('"use client"') &&
  gcss.includes(".rail {") && gcss.includes("scroll-snap-type: x mandatory") &&
  gcss.includes(".pick {"));
check("pick rail keeps the shared gateway buttons",
  homeSrc.includes("entryButtonProps(entry)") &&
  srcOf("components/SoftwareCard.js").includes("export function entryButtonProps"));
check("no Browse the shelves band on the homepage",
  !homeSrc.includes("Browse the shelves") && !homeSrc.includes("cat-tile") &&
  !gcss.includes(".cat-band") && !gcss.includes(".cat-tile"));
check("old featured panel classes are gone",
  !gcss.includes(".feat-panel") && !gcss.includes(".feat-row") && !homeSrc.includes("feat-panel"));
check("chip rail carries the #categories anchor",
  srcOf("components/ChipRail.js").includes('id="categories"') &&
  srcOf("components/Header.js").includes('href="/#categories"'));

// ── Hero video + famous-first shelves (owner, 2026-12-04) ───────────
// The promo plays only in the homepage hero's top band and dissolves
// into the Sky wash below the headline (mask + veil in globals.css);
// the other storefronts' heroes stay plain. Shelves and the chip rail
// share one famous-first display order per platform, read from the
// lib helpers — Browsers no longer opens either surface, and the
// canonical category lists keep their own order everywhere else.
const heroVideoSrc = srcOf("components/HeroVideo.js");
check("hero video: homepage-only player, approved file + treatment",
  homeSrc.includes("<HeroVideo />") &&
  !srcOf("app/(store)/android/page.js").includes("HeroVideo") &&
  !srcOf("app/(store)/games/page.js").includes("HeroVideo") &&
  !srcOf("app/(store)/android/games/page.js").includes("HeroVideo") &&
  heroVideoSrc.includes('src="/videos/hero-promo.mp4"') &&
  heroVideoSrc.includes('poster="/videos/hero-promo-poster.jpg"') &&
  heroVideoSrc.includes("autoPlay") && heroVideoSrc.includes("muted") &&
  heroVideoSrc.includes("loop") && heroVideoSrc.includes("playsInline") &&
  existsSync(path.join(root, "public/videos/hero-promo.mp4")) &&
  existsSync(path.join(root, "public/videos/hero-promo-poster.jpg")));
check("hero video CSS: top band, mask fade, veil, reduced-motion still",
  /\.hero-video \{[^}]*position: absolute/.test(gcss) &&
  /\.hero-video \{[^}]*mask-image: linear-gradient\(180deg, #000 0, #000 52%, transparent 88%\)/.test(gcss) &&
  gcss.includes(".hero-video-veil") &&
  /@media \(prefers-reduced-motion: reduce\) \{\s*\.hero-video-el \{ display: none; \}/.test(gcss));
{
  const { PC_SHELF_ORDER, pcCategoriesInShelfOrder, CATEGORIES: cats } =
    await import("../lib/categories.js");
  const { ANDROID_SHELF_ORDER, androidCategoriesInShelfOrder } =
    await import("../lib/android-categories.js");
  const pcOrder = pcCategoriesInShelfOrder().map((c) => c.slug);
  const androidOrder = androidCategoriesInShelfOrder().map((c) => c.slug);
  check("PC shelf order is the famous-first sequence, complete",
    JSON.stringify(pcOrder) === JSON.stringify(PC_SHELF_ORDER) &&
    pcOrder.length === 16 && pcOrder[0] === "video-editing" &&
    pcOrder.indexOf("browsers") > pcOrder.indexOf("pdf-tools"));
  check("Android shelf order is the famous-first sequence, complete",
    JSON.stringify(androidOrder) === JSON.stringify(ANDROID_SHELF_ORDER) &&
    androidOrder.length === 12 && androidOrder[0] === "communication" &&
    androidOrder[androidOrder.length - 1] === "browsers-stores");
  check("canonical category lists keep their own order (display-only change)",
    cats[0].slug === "browsers");
  check("rail and shelves read the shared display order",
    srcOf("components/ChipRail.js").includes("pcCategoriesInShelfOrder()") &&
    srcOf("components/ChipRail.js").includes("androidCategoriesInShelfOrder()") &&
    homeSrc.includes("pcCategoriesInShelfOrder()") &&
    srcOf("app/(store)/android/page.js").includes("androidCategoriesInShelfOrder()"));
}

// ── Release guards (download gateway + direct-file audit, 2026-12-02) ──
// Free titles download through SoftBazaar's own /get/<slug> gateway; paid
// titles keep honest "Get from official site" buttons. The audit TSV is
// the record of the direct-file pass over every catalog URL.
check("gateway route exists and resolves via the catalog data layer",
  existsSync(path.join(root, "app/get/[slug]/route.js")) &&
  srcOf("app/get/[slug]/route.js").includes("getSoftwareBySlug"));
check("gateway redirects 302 to the entry's official URL and 404s unknown slugs",
  srcOf("app/get/[slug]/route.js").includes("NextResponse.redirect(target") &&
  srcOf("app/get/[slug]/route.js").includes("entry.downloadUrl") &&
  srcOf("app/get/[slug]/route.js").includes("status: 302") &&
  srcOf("app/get/[slug]/route.js").includes("status: 404"));
check("card buttons route free titles through the gateway",
  srcOf("components/SoftwareCard.js").includes("`/get/${entry.slug}`") &&
  !srcOf("components/SoftwareCard.js").includes("href={entry.downloadUrl}"));
check("paid buttons are honestly labelled on cards",
  srcOf("components/SoftwareCard.js").includes('? "Get" : "Download"') &&
  srcOf("components/SoftwareCard.js").includes('"Get from the official website"'));
check("detail page button uses the shared gateway helper",
  srcOf("app/(store)/software/[slug]/page.js").includes('entryButtonProps(entry, "detail")') &&
  srcOf("components/DownloadButton.js").includes("Get from the official website"));
check("home featured rows use the shared gateway helper",
  srcOf("app/(store)/page.js").includes("entryButtonProps(entry)"));
const auditTsv = readFileSync(path.join(root, "catalog-parts/download-audit.tsv"), "utf8").trim().split("\n");
check("download audit covers every catalog entry", auditTsv.length === catalog.length + 1,
  `${auditTsv.length - 1} rows for ${catalog.length} entries`);
const fileAfter = auditTsv.slice(1).filter((l) => l.split("\t")[4] === "FILE").length;
check("direct-file audit: at least 100 titles now resolve to a direct file",
  fileAfter >= 100, `got ${fileAfter}`);

// ── Feature-expansion guards (13 features + item 14, 2026-12-02) ──────
const srcExists = (p) => existsSync(path.join(root, p));
// Item 14: directFile on every entry must match the audit's final class.
const auditBySlug = new Map(
  auditTsv.slice(1).map((l) => { const c = l.split("\t"); return [c[0], c[4]]; })
);
for (const e of catalog) {
  check(`${e.slug} directFile matches the audit`,
    Boolean(e.directFile) === (auditBySlug.get(e.slug) === "FILE"),
    `catalog=${Boolean(e.directFile)} audit=${auditBySlug.get(e.slug)}`);
}
check("same-tab rule lives in the shared button helpers",
  srcOf("components/SoftwareCard.js").includes("downloadTarget") &&
  srcOf("components/SoftwareCard.js").includes("entry.directFile"));
// Feature 1+2+5+6 stores and APIs.
for (const p of [
  "lib/store.js", "app/api/submit/route.js", "app/api/review/route.js",
  "app/api/subscribe/route.js", "app/api/admin/inbox/route.js",
  "app/api/admin/reviews/route.js", "app/api/admin/subscribers/route.js",
  "app/api/admin/subscribers/export/route.js",
  "app/admin/inbox/page.js", "app/admin/reviews/page.js", "app/admin/subscribers/page.js",
  "components/ContactBand.js", "components/NewsletterForm.js",
  "components/ReviewSection.js", "components/ShareRow.js",
  "app/(store)/report/page.js",
]) check(`feature file exists: ${p}`, srcExists(p));
check("reviews are stored pending, never auto-approved",
  srcOf("lib/store.js").includes('status: "pending"'));
check("aggregate markup is gated on approved reviews existing",
  srcOf("app/(store)/software/[slug]/page.js").includes("reviews.length") &&
  srcOf("app/(store)/software/[slug]/page.js").includes("aggregateRating"));
check("gateway records downloads best-effort",
  srcOf("app/get/[slug]/route.js").includes("recordDownload"));
// Feature 4: rivals reference real titles only.
const { RIVALS } = await import("../lib/rivals.js");
const slugSet = new Set(catalog.map((e) => e.slug));
for (const [k, vs] of Object.entries(RIVALS)) {
  check(`rival anchor exists: ${k}`, slugSet.has(k));
  for (const v of vs) check(`rival target exists: ${k} -> ${v}`, slugSet.has(v) && v !== k);
}
// Features 8+12: guides and comparisons reference real titles only.
const { GUIDES } = await import("../lib/guides.js");
check("three starter guides", GUIDES.length === 3, `got ${GUIDES.length}`);
for (const g of GUIDES) {
  check(`guide has 5+ picks: ${g.slug}`, g.picks.length >= 5);
  for (const p of g.picks) check(`guide pick exists: ${g.slug} -> ${p.slug}`, slugSet.has(p.slug));
}
const { COMPARISONS, comparisonSlug } = await import("../lib/comparisons.js");
check("ten written comparisons", COMPARISONS.length === 10, `got ${COMPARISONS.length}`);
for (const c of COMPARISONS) {
  check(`comparison titles exist: ${comparisonSlug(c)}`, slugSet.has(c.a) && slugSet.has(c.b) && c.a !== c.b);
}
for (const p of [
  "app/(store)/guides/page.js", "app/(store)/guides/[slug]/page.js",
  "app/(store)/compare/page.js", "app/(store)/compare/[pair]/page.js",
]) check(`feature file exists: ${p}`, srcExists(p));
// Feature 9: suggestions endpoint + combobox wiring.
check("suggest endpoint exists", srcExists("app/api/suggest/route.js"));
check("search box renders suggestions with keyboard support",
  srcOf("components/SearchBox.js").includes("ArrowDown") &&
  srcOf("components/SearchBox.js").includes("/api/suggest"));
// Feature 11: every filled info field is backed by the verification log.
const infoLog = JSON.parse(readFileSync(path.join(root, "catalog-parts/info-verification.json"), "utf8"));
for (const e of catalog) {
  for (const f of ["version", "fileSize", "windowsVersions"]) {
    if (e[f]) {
      check(`${e.slug} ${f} is sourced`, Boolean(infoLog[e.slug] && infoLog[e.slug][f] === e[f]),
        `catalog=${e[f]} log=${infoLog[e.slug]?.[f]}`);
    }
  }
}
// Feature 13: PWA manifest + worker.
const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.webmanifest"), "utf8"));
check("manifest names the store", typeof manifest.name === "string" && manifest.name.includes("SoftBazaar"));
check("manifest has 192+512 icons",
  manifest.icons.some((i) => i.sizes === "192x192") && manifest.icons.some((i) => i.sizes === "512x512"));
for (const i of manifest.icons)
  check(`manifest icon resolves: ${i.src}`, srcExists(`public${i.src}`));
check("service worker never intercepts the gateway or API",
  srcOf("public/sw.js").includes('"/get/"') && srcOf("public/sw.js").includes('"/api/"'));
check("root layout links the manifest and registers the worker",
  srcOf("app/layout.js").includes("manifest.webmanifest") && srcOf("app/layout.js").includes("SwRegister"));

// ── Neon data layer: file-store fallback (no DATABASE_URL) ─────────────
// With the env var unset, lib/db.js must report disabled and lib/store.js
// must behave exactly as the original JSON store. The round-trip runs in
// a temp cwd because the store resolves data/ from process.cwd().
{
  const os = await import("os");
  const { mkdtempSync, rmSync, readFileSync: readTmp } = await import("fs");
  const { pathToFileURL } = await import("url");
  const savedUrl = process.env.DATABASE_URL;
  const savedCwd = process.cwd();
  const tmp = mkdtempSync(path.join(os.tmpdir(), "sb-store-"));
  try {
    delete process.env.DATABASE_URL;
    process.chdir(tmp);
    const db = await import(pathToFileURL(path.join(root, "lib/db.js")).href);
    check("db layer disabled without DATABASE_URL", db.dbEnabled() === false);
    process.env.DATABASE_URL = "postgres://unused.invalid/db";
    check("db layer enabled when DATABASE_URL is set", db.dbEnabled() === true);
    delete process.env.DATABASE_URL;

    const store = await import(pathToFileURL(path.join(root, "lib/store.js")).href);
    check("fallback submissions start empty", (await store.getSubmissions()).length === 0);
    const sub = await store.addSubmission({ type: "report", name: "T", email: "t@example.com", software: "vlc", message: "broken link" });
    const subs = await store.getSubmissions();
    check("fallback submission round-trips", subs.length === 1 && subs[0].id === sub.id && subs[0].type === "report" && subs[0].software === "vlc");
    const onDisk = JSON.parse(readTmp(path.join(tmp, "data", "submissions.json"), "utf8"));
    check("fallback submission file shape is exact",
      JSON.stringify(Object.keys(onDisk[0]).sort()) === JSON.stringify(["createdAt", "email", "id", "message", "name", "software", "type"]));
    check("fallback submission delete", (await store.deleteSubmission(sub.id)) === true && (await store.getSubmissions()).length === 0);
    check("fallback submission delete missing id", (await store.deleteSubmission("nope")) === false);

    const rev = await store.addReview({ slug: "vlc", rating: 5, name: "T", comment: "great" });
    check("fallback review starts pending", rev.status === "pending" && (await store.getApprovedReviews("vlc")).length === 0);
    check("fallback review approve flow", (await store.setReviewStatus(rev.id, "approved")) === true && (await store.getApprovedReviews("vlc")).length === 1);
    check("fallback review delete", (await store.deleteReview(rev.id)) === true && (await store.getReviews()).length === 0);

    check("fallback download counts", (await store.recordDownload("vlc")) === 1 && (await store.recordDownload("vlc")) === 2 && (await store.getDownloadCounts()).vlc === 2);

    const nl = await store.addSubscriber("Person@Example.com");
    check("fallback subscriber added lower-cased", nl.dupe === false && nl.entry.email === "person@example.com");
    check("fallback subscriber dupe rejected", (await store.addSubscriber("person@example.com")).dupe === true);
    check("fallback subscriber delete", (await store.deleteSubscriber(nl.entry.id)) === true && (await store.getSubscribers()).length === 0);
  } finally {
    if (savedUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = savedUrl;
    process.chdir(savedCwd);
    rmSync(tmp, { recursive: true, force: true });
  }
  check("settings routes through the db layer", srcOf("lib/settings.js").includes('from "./db.js"'));
  check("catalog routes through the db layer", srcOf("lib/software.js").includes('from "./db.js"'));
  check("store keeps its file fallback", srcOf("lib/store.js").includes("readJson") && srcOf("lib/store.js").includes("writeJson"));
  const pkgJson = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  check("pg driver is a dependency", Boolean(pkgJson.dependencies && pkgJson.dependencies.pg));
}

// ── Retest-fix guards (2026-12-02) ────────────────────────────────
// Ranked search, the /all catalogue, branded 404s, the compare tool,
// honest price fields and the download-feedback button.
{
  const { searchSoftware } = await import(path.join(root, "lib/search.js"));
  const { categoryBySlug } = await import(path.join(root, "lib/categories.js"));
  const nameOf = (slug) => categoryBySlug(slug)?.name || slug;
  const ve = searchSoftware(catalog, "video editor", nameOf);
  const veCats = new Set(ve.map((e) => e.category));
  check("search 'video editor' returns the whole Video Editing shelf",
    ve.length >= 12 && veCats.size === 1 && veCats.has("video-editing"),
    `${ve.length} results`);
  const br = searchSoftware(catalog, "browser", nameOf);
  check("search 'browser' leads with real browsers and trims the noise tail",
    br.length <= 16 && br.slice(0, 5).every((e) => e.category === "browsers" || e.androidCategory === "browsers-stores"),
    `${br.length} results`);
  const av = searchSoftware(catalog, "antivirus", nameOf);
  check("search 'antivirus' leads with the Security & Antivirus shelf",
    av.length >= 8 && av[0].category === "security-antivirus");
  const pe = searchSoftware(catalog, "photo editor", nameOf);
  check("search 'photo editor' returns the Photo & Design shelf",
    pe.length >= 10 && pe.every((e) => e.category === "photo-design"));
  check("search empty query stays empty", searchSoftware(catalog, "  ", nameOf).length === 0);
}
check("/all catalogue page exists with the shared browser",
  existsSync(path.join(root, "app/(store)/all/page.js")) &&
  srcOf("app/(store)/all/page.js").includes("CatalogBrowser"));
check("category pages carry the shared browser (sort/filter/count)",
  srcOf("app/(store)/category/[slug]/page.js").includes("CatalogBrowser"));
check("branded 404s exist at root and in the store group",
  existsSync(path.join(root, "app/not-found.js")) &&
  existsSync(path.join(root, "app/(store)/not-found.js")) &&
  srcOf("components/NotFoundContent.js").includes("This shelf is empty"));
check("navigation feedback exists without a soft-404 loading boundary",
  !existsSync(path.join(root, "app/(store)/loading.js")) &&
  existsSync(path.join(root, "app/(store)/all/loading.js")) &&
  existsSync(path.join(root, "components/NavProgress.js")) &&
  srcOf("app/(store)/layout.js").includes("NavProgress"));
check("compare-any-two tool is wired into /compare",
  srcOf("app/(store)/compare/page.js").includes("ComparePicker") &&
  existsSync(path.join(root, "components/ComparePicker.js")));
check("download button carries click feedback + fallback link",
  srcOf("components/DownloadButton.js").includes("use this direct link") &&
  srcOf("components/DownloadButton.js").includes("download page"));
check("header carries no counts pill (owner removed it, 2026-12-04)",
  !srcOf("components/Header.js").includes("header-pill") &&
  !srcOf("components/Header.js").includes("gamesCount"));
check("sitemap includes /all",
  srcOf("app/sitemap.js").includes('entry("/all"'));
check("every paid price carries its official pricing page",
  catalog.filter((e) => e.price).every((e) => e.priceUrl && /^https:\/\//.test(e.priceUrl)));
check("every entry carries an added date",
  catalog.every((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.added || "")));
check("battle.net renders the real icon, not the monogram",
  JSON.parse(readFileSync(path.join(root, "catalog-parts/icon-manifest.json"), "utf8"))["battle-net"]?.file === "/icons/battle-net.png" &&
  existsSync(path.join(root, "public/icons/battle-net.png")));
check("document reads carry the TTL cache (perf fix)",
  srcOf("lib/db.js").includes("DOC_TTL_MS"));
check("function region pinned near the database",
  existsSync(path.join(root, "vercel.json")) &&
  readFileSync(path.join(root, "vercel.json"), "utf8").includes("\"bom1\""));

// ── Expansion guards (Android + extensions + web tools, 2026-12-04) ──
// The store grew beyond PC software. These guards hold the expansion's
// promises: the new shelves exist at honest sizes, no new title is
// paid (the paid-count guard lives in the paid round above), every
// new title links to an official store/listing host (never a file
// host or mirror), the free-games hubs page exists and is in the
// sitemap, and the homepage carries the Android spotlight + band.
{
  const count = (slug) => catalog.filter((e) => e.category === slug).length;
  check("android shelf carries ~30 apps", count("android-apps") >= 28, `got ${count("android-apps")}`);
  check("extensions shelf carries ~12 add-ons", count("browser-extensions") >= 11, `got ${count("browser-extensions")}`);
  // Scoped to the expansion's own categories: the games sections were
  // added the same day (2026-12-04) and carry their own guards below.
  const newEntries = catalog.filter((e) => e.added === "2026-12-04" &&
    (e.category === "android-apps" || e.category === "browser-extensions"));
  check("expansion batches still listed (44 original + the 2026-12-04 catalog fill)",
    newEntries.length >= 44, `got ${newEntries.length}`);
  const OFFICIAL_HOST = /^(f-droid\.org|play\.google\.com|chromewebstore\.google\.com|addons\.mozilla\.org|signal\.org|www\.mozilla\.org|www\.tiktok\.com|www\.photopea\.com|excalidraw\.com|www\.ilovepdf\.com|pixlr\.com|www\.virustotal\.com|www\.speedtest\.net|www\.wolframalpha\.com|www\.deepl\.com|squoosh\.app|app\.diagrams\.net|wetransfer\.com)$/;
  for (const e of newEntries) {
    const host = (() => { try { return new URL(e.downloadUrl).hostname; } catch { return ""; } })();
    check(`${e.slug} links to an official store/listing host`, OFFICIAL_HOST.test(host), host);
    check(`${e.slug} carries no directFile flag (store pages are PAGE class)`, !e.directFile);
  }
  check("free-games page exists with the three official hubs",
    srcExists("app/(store)/free-games/page.js") &&
    srcOf("app/(store)/free-games/page.js").includes("store.epicgames.com/en-US/free-games") &&
    srcOf("app/(store)/free-games/page.js").includes("store.steampowered.com/genre/Free%20to%20Play/") &&
    srcOf("app/(store)/free-games/page.js").includes("www.gog.com/en/games?priceRange=0,0"));
  check("sitemap includes /free-games", srcOf("app/sitemap.js").includes('entry("/free-games"'));
  check("homepage carries the beyond-the-PC band",
    homeSrc.includes("Beyond the PC") && homeSrc.includes('href="/free-games"') &&
    homeSrc.includes('href="/android"'));
  check("cards label non-Windows platforms",
    srcOf("components/SoftwareCard.js").includes("PlatformBadge") &&
    srcOf("components/SoftwareCard.js").includes("downloadLabel") &&
    srcOf("components/SoftwareCard.js").includes("detailLabel"));
  check("catalogue browser filters the new platforms",
    srcOf("components/CatalogBrowser.js").includes('"Android"') &&
    !srcOf("components/CatalogBrowser.js").includes('"Web"'));
  // Search: the compound shelf must not hijack the plain one.
  const { searchSoftware } = await import(path.join(root, "lib/search.js"));
  const { categoryBySlug } = await import(path.join(root, "lib/categories.js"));
  const nameOf = (slug) => categoryBySlug(slug)?.name || slug;
  const ext = searchSoftware(catalog, "browser extension", nameOf);
  check("search 'browser extension' leads with the extensions shelf",
    ext.length >= 8 && ext[0].category === "browser-extensions", `${ext.length} results`);
  const andr = searchSoftware(catalog, "android", nameOf);
  check("search 'android' surfaces the Android shelf at the top",
    andr.filter((e) => e.category === "android-apps").length >= 25 &&
    andr.slice(0, 3).some((e) => e.category === "android-apps"),
    `${andr.length} results`);
}

// ── Platform-split guards (PC/Android split + web-tools removal +
// button wording + commission structure, 2026-12-04) ────────────────
// The owner's corrections after reviewing the expansion live: the two
// platforms never mix, web tools are gone entirely, buttons carry one
// word, and the affiliate structure exists with every value empty.
{
  const { ANDROID_CATEGORIES } = await import("../lib/android-categories.js");
  const androidSlugs = new Set(ANDROID_CATEGORIES.map((c) => c.slug));
  check("software + apps total 490 after the catalog-deals expansion + office apps",
    catalog.filter((e) => e.category !== "pc-games" && e.category !== "android-games").length === 490,
    `got ${catalog.filter((e) => e.category !== "pc-games" && e.category !== "android-games").length}`);
  check("no web-tools category survives",
    !categorySlugs.has("web-tools") &&
    catalog.every((e) => e.category !== "web-tools"));
  check("no entry ships with an affiliateUrl set",
    catalog.every((e) => !e.affiliateUrl));
  const androidEntries = catalog.filter((e) => e.category === "android-apps");
  check("every android app carries a valid android shelf",
    androidEntries.every((e) => androidSlugs.has(e.androidCategory)));
  const usedShelves = new Set(androidEntries.map((e) => e.androidCategory));
  check("at least 4 android shelves are stocked", usedShelves.size >= 4,
    `got ${usedShelves.size}`);
  check("gateway prefers an affiliateUrl when one exists",
    srcOf("app/get/[slug]/route.js").includes("entry.affiliateUrl"));
  check("platform switch component exists and both storefronts use it",
    srcExists("components/PlatformSwitch.js") &&
    homeSrc.includes("PlatformSwitch") &&
    srcOf("app/(store)/android/page.js").includes("PlatformSwitch") &&
    srcOf("app/(store)/all/page.js").includes("PlatformSwitch"));
  check("homepage is the PC storefront (no android shelf on it)",
    !homeSrc.includes("ANDROID_SPOTLIGHT") && !homeSrc.includes("Now on Android too") &&
    homeSrc.includes("isPcEntry"));
  check("android storefront page exists with its own shelves",
    srcExists("app/(store)/android/page.js") &&
    srcExists("app/(store)/android/category/[slug]/page.js"));
  check("support note exists with conditional wording and the detail page carries it",
    srcExists("components/SupportNote.js") &&
    srcOf("components/SupportNote.js").includes("may earn a small commission") &&
    srcOf("components/SupportNote.js").includes("some partners") &&
    srcOf("app/(store)/software/[slug]/page.js").includes("SupportNote"));
  check("sitemap lists the android storefront, not the old mixed shelf",
    srcOf("app/sitemap.js").includes('entry("/android"') &&
    srcOf("app/sitemap.js").includes("ANDROID_CATEGORIES") &&
    srcOf("app/sitemap.js").includes('"android-apps"'));
  check("header announces no platform counts (pill removed, 2026-12-04)",
    !srcOf("components/Header.js").includes("PC titles"));
  check("paid card buttons lead to the detail page, never straight out",
    srcOf("components/SoftwareCard.js").includes("`/software/${entry.slug}`"));
}

// ── Games-sections guards (PC + Android games, 2026-12-04) ──────────
// Famous games are the store's magnet, under the same legal line as
// everything else: official stores only (Steam, Epic, Riot, EA,
// publishers' own sites, Google Play), never a file host or mirror,
// and no GTA VI — its PC version does not exist.
{
  const { PC_GAME_CATEGORIES, ANDROID_GAME_CATEGORIES } = await import("../lib/game-categories.js");
  const pcGenres = new Set(PC_GAME_CATEGORIES.map((c) => c.slug));
  const androidGenres = new Set(ANDROID_GAME_CATEGORIES.map((c) => c.slug));
  const pcGames = catalog.filter((e) => e.category === "pc-games");
  const androidGames = catalog.filter((e) => e.category === "android-games");
  check("pc games shelf carries ~100 famous titles", pcGames.length >= 100, `got ${pcGames.length}`);
  check("android games shelf carries ~55 famous titles", androidGames.length >= 55, `got ${androidGames.length}`);
  check("catalog totals 490 + all games with the games sections",
    catalog.length === 490 + pcGames.length + androidGames.length, `got ${catalog.length}`);
  check("every pc game carries a valid pc genre",
    pcGames.every((e) => pcGenres.has(e.gameCategory)));
  check("every android game carries a valid android genre",
    androidGames.every((e) => androidGenres.has(e.gameCategory)));
  const usedPcGenres = new Set(pcGames.map((e) => e.gameCategory));
  const usedAndroidGenres = new Set(androidGames.map((e) => e.gameCategory));
  check("at least 4 pc game genres are stocked", usedPcGenres.size >= 4, `got ${usedPcGenres.size}`);
  check("at least 4 android game genres are stocked", usedAndroidGenres.size >= 4, `got ${usedAndroidGenres.size}`);
  check("every pc genre shelf carries at least 2 games",
    PC_GAME_CATEGORIES.every((c) => pcGames.filter((e) => e.gameCategory === c.slug).length >= 2));
  check("every android genre shelf carries at least 2 games",
    ANDROID_GAME_CATEGORIES.every((c) => androidGames.filter((e) => e.gameCategory === c.slug).length >= 2));
  const GAME_HOST = /^(store\.steampowered\.com|store\.epicgames\.com|playvalorant\.com|www\.leagueoflegends\.com|www\.roblox\.com|genshin\.hoyoverse\.com|www\.minecraft\.net|www\.fallguys\.com|play\.google\.com|www\.escapefromtarkov\.com)$/;
  for (const e of [...pcGames, ...androidGames]) {
    const host = (() => { try { return new URL(e.downloadUrl).hostname; } catch { return ""; } })();
    check(`${e.slug} links to an official game store host`, GAME_HOST.test(host), host);
    check(`${e.slug} carries no directFile flag (store pages are PAGE class)`, !e.directFile);
  }
  const paidGames = [...pcGames, ...androidGames].filter((e) => e.license === "Paid");
  check("exactly 89 paid games, all honestly labelled", paidGames.length === 89, `got ${paidGames.length}`);
  check("the famous magnet titles are listed",
    ["fortnite", "grand-theft-auto-v", "minecraft", "valorant", "counter-strike-2", "roblox",
     "pubg-mobile", "free-fire-max", "roblox-android", "call-of-duty-mobile", "minecraft-android"]
      .every((s) => catalog.some((e) => e.slug === s)));
  check("no GTA VI listing exists (its PC version is not released)",
    !catalog.some((e) => /gta[- ]?vi|grand-theft-auto-vi/i.test(e.slug) || /grand theft auto vi/i.test(e.name)));
  check("games storefront pages exist",
    srcExists("app/(store)/games/page.js") &&
    srcExists("app/(store)/games/category/[slug]/page.js") &&
    srcExists("app/(store)/android/games/page.js") &&
    srcExists("app/(store)/android/games/category/[slug]/page.js"));
  check("pc games page carries the honest GTA VI warning",
    srcOf("app/(store)/games/page.js").includes("GTA VI") &&
    srcOf("app/(store)/games/page.js").includes("has not been"));
  check("type switch component exists and both levels use it",
    srcExists("components/TypeSwitch.js") &&
    homeSrc.includes("TypeSwitch") &&
    srcOf("app/(store)/android/page.js").includes("TypeSwitch") &&
    srcOf("app/(store)/games/page.js").includes("TypeSwitch") &&
    srcOf("app/(store)/android/games/page.js").includes("TypeSwitch") &&
    srcOf("app/(store)/all/page.js").includes("TypeSwitch"));
  // Owner's layout correction (2026-12-04): the counts line under the
  // search bar is gone everywhere, and the type switch sits directly
  // below the search bar in its place — on all four hero pages.
  for (const p of ["app/(store)/page.js", "app/(store)/android/page.js",
                   "app/(store)/games/page.js", "app/(store)/android/games/page.js"]) {
    const src = srcOf(p);
    check(`${p} hero carries no counts line`,
      !src.includes("hero-stats"));
    check(`${p} type switch sits directly below the search bar`,
      src.indexOf("hero-search") > -1 &&
      src.indexOf("<TypeSwitch") > src.indexOf("hero-search"));
  }
  check("homepage stays software-only and carries a games shelf",
    homeSrc.includes("isGameEntry") && homeSrc.includes("Top PC Games"));
  check("sitemap lists the games storefronts and genres",
    srcOf("app/sitemap.js").includes('entry("/games"') &&
    srcOf("app/sitemap.js").includes('entry("/android/games"') &&
    srcOf("app/sitemap.js").includes("PC_GAME_CATEGORIES") &&
    srcOf("app/sitemap.js").includes("ANDROID_GAME_CATEGORIES"));
  check("header announces no games count (pill removed, 2026-12-04)",
    !srcOf("components/Header.js").includes("header-pill"));
  check("cards and detail pages badge games by type",
    srcOf("components/SoftwareCard.js").includes("TypeBadge") &&
    srcOf("app/(store)/software/[slug]/page.js").includes("TypeBadge"));
  check("search groups games under their own heading",
    srcOf("app/(store)/search/page.js").includes('"Games"') &&
    srcOf("app/(store)/search/page.js").includes("isGameEntry"));
  // Search: game phrases land on the games shelves, and a famous title
  // search finds both platforms' listings.
  const { searchSoftware } = await import(path.join(root, "lib/search.js"));
  const { categoryBySlug } = await import(path.join(root, "lib/categories.js"));
  const nameOf = (slug) => categoryBySlug(slug)?.name || slug;
  const pcg = searchSoftware(catalog, "pc games", nameOf);
  check("search 'pc games' leads with the pc games shelf",
    pcg.length >= 20 && pcg.slice(0, 5).every((e) => e.category === "pc-games"),
    `${pcg.length} results`);
  const mc = searchSoftware(catalog, "minecraft", nameOf);
  check("search 'minecraft' finds the pc and android listings",
    mc.some((e) => e.slug === "minecraft") && mc.some((e) => e.slug === "minecraft-android"),
    `${mc.length} results`);
}

// ── Deals guards (catalog expansion + /deals, 2026-12-04) ──────────
// The /deals page lists only verified, dated, official giveaways.
// These guards hold its structure: the data lib and page exist, every
// deal is fully formed with a parseable end moment, the header links
// it, the homepage carries the strip, and the sitemap lists it. No
// assertion depends on a deal still being live — offers expire.
{
  const { DEALS } = await import("../lib/deals.js");
  check("deals lib lists at least one verified deal", Array.isArray(DEALS) && DEALS.length >= 1,
    `got ${DEALS && DEALS.length}`);
  for (const d of DEALS) {
    check(`deal "${d.title}" is fully formed`,
      !!d.title && !!d.store && /^https:\/\//.test(d.storeUrl) && !!d.normalPrice &&
      !Number.isNaN(Date.parse(d.endsAtISO)) && !!d.endsLabel && !!d.blurb);
    check(`deal "${d.title}" links to its official store`,
      /(epicgames\.com|gog\.com|steampowered\.com|play\.google\.com)/.test(d.storeUrl), d.storeUrl);
    if (d.catalogSlug) {
      check(`deal "${d.title}" reuses its catalog slug`,
        catalog.some((e) => e.slug === d.catalogSlug), d.catalogSlug);
    }
  }
  check("deals page exists with the honesty line",
    srcExists("app/(store)/deals/page.js") &&
    srcOf("app/(store)/deals/page.js").includes("expired deals are removed"));
  check("header links Free Deals", srcOf("components/Header.js").includes('href="/deals"'));
  check("homepage carries the deals strip",
    homeSrc.includes("deals-strip") && homeSrc.includes('href="/deals"'));
  check("sitemap includes /deals", srcOf("app/sitemap.js").includes('entry("/deals"'));
}

console.log(`\nSoftBazaar catalog tests: ${pass} passed, ${fail} failed (${catalog.length} entries, ${iconCount} real icons)`);
if (failures.length) {
  console.log("\nFAILURES (first 40):");
  for (const f of failures.slice(0, 40)) console.log(" -", f);
  process.exit(1);
}
