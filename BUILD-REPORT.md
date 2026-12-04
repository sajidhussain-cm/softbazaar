# SoftBazaar — Build Report

**What it is:** a Play Store-style software store for PC/laptop software where
every title is genuinely free (open source, freeware, or the official free
version) and every Download button goes straight to the developer's official
download. Built 2026-12-02. Local project only — not yet deployed.

## Catalog — final verified count: 182 titles

Researched 194 candidates in 5 parallel batches; 5 cross-batch duplicates
removed at merge (189); every remaining link verified by script
(`tests/verify-links.sh`, HEAD then range-GET, redirects followed); 6 links
fixed with a corrected official URL; 7 titles dropped because their official
link could not be verified from this network or had no https route.
Full log: `catalog-parts/verification.json` (+ raw `verification.tsv`).

| Category | Titles |
|---|---|
| Browsers | 12 |
| Video Players & Media | 12 |
| Video Editing | 11 |
| Photo & Design | 12 |
| Office & Productivity | 14 |
| PDF Tools | 12 |
| Audio & Music | 10 |
| Security & Antivirus | 12 |
| System Utilities | 15 |
| Download & Internet Tools | 12 |
| Communication | 12 |
| Gaming | 11 |
| Programming & Development | 15 |
| Screen Recording & Streaming | 11 |
| Cloud & Backup | 11 |
| **Total** | **182** |

Featured on the home page: 15 titles. No version numbers, file sizes,
ratings or download counts anywhere — none were invented.

**Dropped at verification (honest list):** VLC (videolan.org unreachable from
the build network — curl 000 on both hosts; its official URL is correct and
it should be re-added from the admin panel or a later pass once it can be
verified), PotPlayer (host unreachable), Blender, Avidemux, Dolphin Emulator
(vendor hosts refuse scripted checks, 403 twice), WhatsApp Desktop (400 to
scripted checks), PhotoScape X (vendor serves downloads over http only —
fails the site's https bar).

**Fixed on the one allowed retry:** Kodi (official mirror), SMPlayer,
Anytype, Epic Games Launcher (official CDN installer), Cobian Reflector and
Lightworks (vendor homepages — single-product sites where the download is
the front page's own link).

## Pages & features

- Home: store-sign hero with live catalog stats, Featured shelf, one shelf
  per category; sticky header with wide search + category chip rail.
- Category pages ×15 with intro copy; software detail pages ×182 (tile,
  license/platform badges, description, features, information card, big
  Download button, the line "Official download from the developer — always
  the latest safe version.", Similar software shelf).
- Search (`/search?q=`), About, Contact (email from settings, default
  sajidhussaing25@gmail.com), Privacy, Terms — genuine copy covering the
  free-only rule, official-source downloads and trademark ownership.
- sitemap.xml (202 URLs), robots.txt, full favicon set + OG image,
  per-page metadata + canonicals from `SITE_URL` in `lib/site.js`
  (placeholder `https://softbazaar.vercel.app` until deploy).
- App icons are code-rendered monogram tiles (initials on each app's accent
  colour) — no hotlinked images anywhere.

## Admin panel — /admin

Distinct design: white console, ink left rail with tangerine active marker.
Password login (default `softbazaar-admin`; `ADMIN_PASSWORD` env overrides;
warning banner while the default is in use). Dashboard (live titles,
categories, featured + per-category table), Software manager (search,
add/edit/delete, live + featured toggles — validated server-side: known
categories, license vocabulary, https-only URLs, unique slugs), Site
settings (name, tagline, description, contact email, announcement bar,
footer note). Edits persist to `data/*.json` locally.

## Tests — all actually run, all passing

- `npm test` (catalog integrity): **4,007 checks passed, 0 failed** —
  unique slugs, valid categories, required fields, license vocabulary,
  https official URLs, no filelocker hosts, and every entry present in the
  verification log as passed.
- Production build: **clean** (36 routes; home First Load 96.1 kB).
- Route sweep against the production server: **32/32 × HTTP 200** (home,
  all 15 categories, 5 detail pages, search, static pages, sitemap, robots,
  favicon, OG image, admin login); `/admin` unauthenticated → 307 to login;
  sitemap contains exactly 202 URLs.
- Playwright (headless Chromium, `tests/e2e.py`): **12/12 passed** — 0px
  overflow at 1440 and 390, zero console/page errors, search "Firefox"
  returns Mozilla Firefox with a working detail link, detail page carries
  the honest line and the official mozilla.org download URL, admin login
  works, and toggling Brave Browser off in the panel removes it from the
  public store and back on restores it. Screenshots in `screenshots/`.
  (The brief's example query was "VLC"; Firefox was substituted because VLC
  itself was dropped at link verification — see above.)

## Limitations

- Admin edits (settings + catalog) persist to local JSON; on Vercel's
  ephemeral filesystem they reset on redeploy — same caveat as the owner's
  other panels; the data layer is store-agnostic so a Supabase table can
  replace the files later without touching callers.
- Two download URLs (Cobian Reflector, Lightworks) land on the vendor's
  homepage rather than a file, because those single-product vendors moved
  their download pages; the file is one click from there, served by the
  vendor. All other 180 buttons hit a file or a download endpoint directly.
- Search is a simple substring match over name/tagline/description/
  developer/category — adequate at this catalog size.
- Contact is email-only (no form backend), matching the owner's other sites.

## Deploy notes (for the parent/owner step)

- GitHub repo name: `softbazaar` · Vercel project name: `softbazaar`.
- No environment variables required. Optional: `ADMIN_PASSWORD` to replace
  the default admin password.
- After deploy assigns the real domain, set `SITE_URL` in `lib/site.js`
  (one line) and rebuild — canonicals, sitemap and OG tags follow.
- Git: initialised locally, committed as Sajid Hussain
  <sajidhussaing25@gmail.com>; nothing pushed.

## Addendum (post-build, before first deploy)

- VLC Media Player re-added (catalog now 183 titles; Video Players & Media now 13). Its official page (videolan.org) confirms the current Windows release; the official 64-bit installer URL on get.videolan.org returned HTTP 200 on re-check and is recorded in the verification log.

---

# Redesign (v2) — premium pass + real icons

Owner review of v1 rejected the design as childish. Three complaints:
(1) no premium/professional feel, (2) unprofessional favicon, (3) letter
monograms instead of the real software icons. All three were fixed; the
catalog, download URLs, search, categories, detail pages, admin behaviour
and settings were not touched functionally.

## Audit findings on v1 (client-eye)

- Monogram tiles everywhere: software was identified by initials on a
  coloured square — the opposite of how people recognise software.
- Hero visual was three oversized rotated letter tiles; nothing on the
  page proved the catalogue was real.
- Favicon was a flat tangerine square with plain "SB" text — no depth,
  no craft, weak at 16px.
- Cards were thin: 56px tiles, 16px names, flat surfaces, no shadow
  system, hover state was a border colour change only.
- Footer repeated a "More shelves" heading twice; admin was serviceable
  but visually disconnected from the storefront brand.

## Real icons — pipeline and coverage

Pipeline scripts in `tests/`: `fetch-icons.py` (vendor apple-touch/icon
links → Simple Icons → Wikimedia Commons → GitHub repo assets/avatar →
Google favicon service), `fix-icons.py` (Simple Icons via the jsDelivr
npm package — the cdn.simpleicons.org endpoint 404s on brands the package
still ships, e.g. Slack/Node.js — plus GitHub org avatars, Commons
search, vendor-page logo scrapes), `swap-icons.py` / `swap-icons-2.py`
(review-driven replacements + GitHub tree search + Flathub appstream
icons). Every icon is stored locally in `public/icons/` and recorded in
`catalog-parts/icon-manifest.json` (file, source, dimensions, verified).

**Result: 171 of 183 titles (93.4%) show their genuine product icon.**
Every icon was verified on rendered contact sheets of the whole catalog
(`screenshots/icons-sheet-a.png`, `icons-sheet-b.png`). 27 initially
fetched icons were REJECTED on visual review as wrong product, personal
avatars/photos, parent-company logos or invisible glyphs — including
Mozilla Firefox (wrong glyph), QMPlay2 / LosslessCut / VidCutter /
RawTherapee (personal avatars and pet photos), Microsoft Teams /
OneDrive / Visual Studio / PowerToys (generic Microsoft squares),
Krita / Okular / Calligra (generic KDE site favicon), Signal (invisible
white glyph), WinSCP (a SourceForge badge), TreeSize (a JAM Software
company logo, then a screenshot — replaced with the genuine 80px product
icon, a documented exception to the ≥96px rule), CPU-Z / HWMonitor (a
CPUID banner photo — replaced with CPUID's own product SVGs).

**Fallbacks (12) — designed monogram tile, no obtainable genuine icon:**
Battle.net, Cakewalk by BandLab, CamStudio, Cobian Reflector,
Everything (voidtools), JDownloader 2, KeePass, Microsoft PowerToys,
ocenaudio, PDFgear, PuTTY, Recuva. In each case the vendor blocks bots,
serves only sub-96px favicons, or does not publish the icon anywhere
reachable; a wrong logo was judged worse than an honest placeholder.

## Redesign changes

- `DESIGN.md` rewritten for v2 before code (reference study: Apple App
  Store app-row grammar, Microsoft Store hero/rail rhythm, Setapp
  curation wall + trust band, ThemeForest-grade directory tiles, Taste
  motion rules, shadcn/ui token discipline).
- Hero: eyebrow + 60px Archivo headline, large search, stat row with
  hairline dividers, and a framed mosaic panel of 20 REAL icons.
- Featured: App-Store-style wide rows (76px icon, name/tagline/developer,
  license badge, pill Download) in one bordered panel.
- New "Browse the shelves" category-tile band with live counts; new ink
  promise band mid-page (official sources / latest safe version /
  genuinely free).
- Cards: 64px real-icon tiles on white frames, 17px names, one shadow
  system (rest/lift/panel), 2px hover lift, download arrow glyph.
- Detail page: 120px icon hero panel; sticky download card in the right
  rail (big button, honest line, information list); similar shelf.
- Header/footer: brand-mark image replaces the text tile; footer is now
  an ink bookend — brand block, all 15 categories in three columns under
  one heading, Site column.
- Admin: brand mark in rail + login, icon thumbnails in the software
  table, panel shadows; behaviour unchanged.
- Favicon: crafted app-tile mark — tangerine squircle with a subtle
  vertical sheen and a bold Archivo-800 "S". Two variants (tangerine and
  deep-ink) were rendered and judged at 512/64/32/16px on light and dark;
  the ink variant disappears at 16px on dark tab bars, so tangerine
  ships. Full set from one master via `tests/make-favicon.py`:
  `app/icon.png` 512, `app/favicon.ico` (16/24/32/48/64),
  `app/apple-icon.png` 180, `public/favicon-16/32.png`,
  `public/brand-mark.png`.
- OG image regenerated (`tests/make-og.py`): brand mark + wordmark +
  headline + mosaic of 16 real icons.

## Test results (final build, all actually run)

- `npm test`: **4,952 passed, 0 failed** — original catalog integrity
  suite plus new icon checks (manifest record per entry, file exists,
  type/dimensions match manifest, ≥96px floor with the one documented
  exception, fallbacks must be marked unverified, ≥85% real coverage).
- Production build: clean; home First Load JS ~96 kB class, shared 87.2 kB.
- Route sweep on the production server: **34/34 × HTTP 200** (home, 15
  categories, sampled details incl. vlc-media-player and putty, search,
  admin login, favicon set, OG image, sitemap, robots).
- Playwright `tests/e2e.py`: **12/12 passed** — 0px overflow at 1440 and
  390, zero console/page errors, search finds Firefox, detail download
  href verified as the official mozilla.org URL, admin login + Brave
  toggle off/on round-trip.
- Screenshots visually reviewed: home (1440 viewport + scrolled full
  page), home 390, category 1440, Firefox detail 1440, VLC detail 390,
  admin dashboard 1440, both icon contact sheets. Two defects found in
  review and fixed: mobile hero stats wrapped with a stray divider
  (fixed), footer category list collapsed to one column (CSS columns
  vs grid specificity — fixed and re-shot).

## Limitations

- Card icons use `loading="lazy"` (183 icons, 2.8 MB total on disk);
  they load on scroll exactly like other stores. Stitched full-page
  screenshots taken without scrolling show empty tile frames — a
  capture artifact, verified by a scroll-through pass.
- 12 fallback monograms remain (listed above); each can be upgraded by
  adding one file to `public/icons/` + one manifest record — the admin
  panel cannot do this yet.
- Wide vendor wordmarks (RawTherapee, Revo Uninstaller, AOMEI) render
  small in square tiles; they are the genuine logos those vendors ship.
- Admin/catalog persistence caveat from v1 is unchanged (data/*.json is
  ephemeral on Vercel).

---

## v3 addendum — Sky Gradient Wash + owner homepage changes (2026-12-02)

Built on the v2 warm-paper design (the Slate Glass build was applied,
rejected by the owner and reverted the same night; this release starts
from that reverted state). Backup first: branch
`backup-2026-12-02-pre-sky` + archive in the Vibe Builder library.

- **Background — Sky Gradient Wash (owner pick, option 2 of 5):** the
  cream ground is replaced site-wide on store pages by
  `linear-gradient(180deg, #DCEEFF 0, #EDF5FD 380px, #FFFFFF 900px)` —
  light sky at the top melting into pure white; the final stop extends
  so long pages stay white. Supporting tokens cooled to match
  (`--paper-deep #E9F1F9`, `--line #E0E8F1`, `--line-dark #C2D2E2`);
  ink and tangerine unchanged; white cards stay white. The admin
  console re-pins the v2 warm tokens in admin.css, so the panel's look
  is deliberately unchanged.
- **Header:** the search box is gone. Brand left; section links
  (Categories / Featured / Top shelves / About) right; an ink pill at
  the far right shows the live title count, computed from the
  catalogue. The chip rail now derives its active chip from the live
  route via a client component (`usePathname`) — see FIX B.
- **Hero:** centred copy (kicker with tangerine rules, headline,
  sub-line, stat chips), ONE full-width search bar spanning the
  content width (same `/search` behaviour — now the page's only
  search), then the trending wall as ONE sliding row: white panel,
  the `getTrending()` set rendered twice, `translateX(−50%)` over
  58s, hover/focus pause, name pill on hover, aria-hidden duplicate
  set, reduced-motion → swipeable strip. The static mosaic is gone.
  `getTrending()` = Featured titles first (owner-controlled via
  /admin/software) + well-known fillers, capped at 20.
- **Promise band moved to the end:** it is now the homepage's last
  section, after every shelf, sitting flush against the ink footer.
  Its first column was sharpened (owner's copy item): the store
  "never hosts, repackages or bundles files", every download arrives
  untouched from the developer's own servers — "exactly as safe as
  downloading from the developer's own website". No absolute
  guarantees.
- **AdSense-ready slots:** `components/AdSlot.js` (+ `AdPush`) and a
  new `adsensePublisherId` site setting (Admin → Site settings,
  default EMPTY). Positions: leaderboard under the hero, in-feed
  inside long card grids after the 8th card (`components/CardGrid.js`,
  home shelves + category pages), detail-page sidebar, end-of-page
  above the footer. HARD RULE verified both ways: empty ID → zero ad
  containers in the DOM; a test ID → all positions render responsive
  units with that client ID (home 17, category 2, detail 2). No real
  publisher ID was inserted.
- **FIX A — Lightworks icon blank:** the diagnosis supplied with the
  job had the two glyph groups inverted. Parsing the file showed the
  default-shown group (`#light-icon`) is the BLACK-filled glyph and
  the white-filled group (`#dark-icon`) appears only under
  `prefers-color-scheme: dark` — so the tile went blank for visitors
  whose OS/browser runs a dark colour scheme (white glyph on the
  light tile bed). Geometry of both groups is identical (verified
  programmatically). The file is now a standalone SVG containing only
  the black glyph (16 rects, `viewBox="0 0 320 320"`, scheme switch
  removed); same path, manifest untouched. Card + detail screenshots
  show the mark clearly.
- **FIX B — wrong chip lit:** the rail used to receive one fixed
  `active` value from the store layout, so category pages lit "All
  software". The rail is now `components/ChipRail.js`, a client
  component that reads `usePathname`: "/" → All software,
  "/category/<slug>" → that chip, anything else → none. Playwright
  asserts all three cases.
- **Tests:** `npm test` 4,958/0 (6 new source-level guards: AdSense
  default empty + render-nothing gate, no header search, chip rail
  uses usePathname, Lightworks has no scheme switch, promise copy
  present). Production build clean. New `tests/e2e-sky.py` 33/33
  (header search absence, pill count, gradient computed style, hero
  search → /search?q=Firefox, marquee 40 tiles + measured 46px/1.2s
  slide + hover pause/pill, promise band last + copy, zero ad
  containers on home/category/detail, FIX A + FIX B assertions, admin
  AdSense field, 0px overflow at 1440 + 390, zero console errors).
  Legacy `tests/e2e.py` 12/12 (its header-search step now uses the
  hero search). Route sweep 22/22 × 200.
- **Limitations (honest):** ad units use AdSense's responsive auto
  format — no per-unit slot IDs exist yet, so placement-level
  reporting/control in AdSense would need slot IDs added later; the
  script load also enables Auto Ads if the owner turns it on in his
  AdSense account. Everything else from the v2 limitations list is
  unchanged (12 monogram fallbacks; data/*.json persistence ephemeral
  on Vercel; default admin password until the owner changes it).

## Paid catalogue addendum — 22 paid titles integrated (2026-12-02)

- **What:** the verified paid pack (`~/workspace/softbazaar-paid-pack/`)
  is merged into the live catalogue: 183 → **205 titles**. Every paid
  download points at the maker's official page (trial or product page);
  no prices were invented (the schema has no price field). Icons: 22
  genuine marks merged into `public/icons/` + the icon manifest (real
  icons now 193/205). Verification records merged into
  `catalog-parts/verification.json` with honest statuses (the bot-walled
  vendors — Adobe, McAfee, Autodesk, AnyDesk — are recorded as verified
  by page-text fetch, not curl). Backup first: branch
  `backup-2026-12-02-pre-paid` + archive in the library backups folder.
- **Featured:** `microsoft-365` and `adobe-photoshop` are featured
  (featured total 16 → 18, the test cap), so both ride the sliding
  trending row and the Featured shelf. Owner can change this in
  /admin/software at any time.
- **Badges:** two new licence values — `Paid` renders as a solid ink
  pill (`.badge.paid`), `Paid · Free Trial` as a white pill with a 1.5px
  ink inset ring (`.badge.trial`) — a deliberately different family from
  the soft-tinted free badges. The admin API validation and the admin
  software form accept both new values, so paid entries stay editable.
- **Detail pages:** a paid title states plainly beside its download
  button that it is paid software (with the maker's free trial noted
  where the licence carries one), the price row reads "Paid" / "Paid —
  free trial available" instead of the previously hardcoded "Free", and
  the page metadata no longer claims a free download.
- **Copy:** every free-only claim was removed or rewritten — site
  description + tagline (`lib/site.js`), layout title/OG alt, hero
  eyebrow/headline/sub-line/stat ("205 titles — free & paid"), header
  pill ("205 titles"), promise band's third column ("Honestly labelled,
  checked by hand"), About (including the old "no paid products" rule,
  replaced by an honest-pricing rule), Contact suggestion criteria,
  Terms, category metadata + empty-state line, the four price-promising
  category blurbs, search box placeholder, search results line, the
  settings footer-note default and an admin placeholder example.
  Nothing on the site claims the catalogue is free-only, and nothing
  claims a paid title is free.
- **Icon fix found on the way in:** `microsoft-office-2024.svg` shipped
  from the pack with an Inkscape-style namespaced root (`<ns0:svg>`,
  every element prefixed). Normalized to a plain `<svg>` document
  (prefix stripped throughout, XML re-validated) — the genuine Office
  "O" glyph, rendering verified on the card screenshot.
- **Tests:** `npm test` **5,562 passed, 0 failed** (license vocabulary
  extended; new guards: exactly 22 paid titles, both famous names
  featured, paid badge classes present, no hardcoded Free price, no
  "genuinely free" left in the six free-only surfaces). Production build
  clean. New `tests/e2e-paid.py` **36/36**: pill + hero stats show the
  true 205, trending row carries Microsoft 365 + Photoshop, alias
  searches (excel / ms office / photoshop / idm) find the paid titles,
  paid detail pages show badge + paid note + official button URL +
  honest price row (Norton verified as plain Paid with NO trial
  claimed), Office category renders all 17 cards with the trial badge
  on the Microsoft 365 card, sitemap lists exactly 205 software pages,
  0px overflow at 1440 + 390, zero console errors. Legacy suites still
  green: `tests/e2e.py` 12/12 (count updated to 205), `tests/e2e-sky.py`
  33/33 (its stale "183 free titles" pill assertion updated to the new
  wording). Screenshots: `paid-home-1440.png`,
  `paid-detail-microsoft-365-1440.png` (+390),
  `paid-category-office-1440.png`, card close-ups
  `paid-m365-card.png` / `paid-office-2024-card.png` — all reviewed.
- **Limitations (honest):** four pack icons are documented best-
  available marks rather than perfect product icons (Acrobat Pro =
  Adobe "A" favicon, Camtasia = TechSmith favicon, Filmora =
  Wondershare glyph, IDM = the maker's box render) — recorded in the
  pack report and the manifest details. Paid titles carry no prices by
  design (makers change them; the official page is one click away).
  Everything else from the v3 limitations list is unchanged.

## Addendum — Sticky rail + borderless trending strip (2026-12-02)

Owner fixes from his own screenshots of the live site. Backup first:
branch `backup-2026-12-02-pre-sticky` at b83a906 + archive
`~/workspace/vibe-builder-library/backups/softbazaar-pre-sticky-2026-12-02.tar.gz`.

- **Issue 1 — sticky stack.** The brand header and the chip rail used to
  stick together (~138px of screen gone while scrolling, content sliding
  under the rail). Now: `.site-header` is no longer sticky and scrolls
  away; `ChipRail` moved out of `Header.js` into `app/(store)/layout.js`
  as the header's sibling (a sticky element can only travel inside its
  parent's box), and `.chip-rail` itself is `position: sticky; top: 0`
  with a solid `#eef6fd` background, hairline borders and a soft bottom
  shadow — content never shows through it. Anchor offsets retuned to the
  rail alone: `scroll-margin-top` 138px → 74px for #featured /
  #categories / #top-shelves (rail measures 59px; anchors land at 74px).
  Dependent adjustment: the detail page's sticky download card offset
  132px → 76px, so it sits just under the rail instead of floating
  below a dead gap. Mobile is the same: rail only.
- **Issue 3 — trending panel removed.** `.wall-panel` (white card,
  border, panel shadow, 22px padding) is gone. The section is now
  `.trend-strip`: a slim muted label line ("● Trending on SoftBazaar" /
  "Updated weekly"), then the unchanged marquee riding directly on the
  sky-gradient background, then the caption line. Tiles keep their own
  white rounded squares + shadow. Section margins/padding reduced
  (36px/48px → 30px/42px; marquee padding trimmed).
- **Tests:** `npm test` 5,567 passed / 0 failed (5 new source guards:
  header not sticky, rail sticky + solid, rail outside header, anchor
  margin 74px, no wall-panel). Production build clean. New Playwright
  gate `tests/e2e-sticky.py`: **14/14** — header fully out of view after
  600px scroll while the rail stays at top 0 (desktop + 390px), rail
  background solid `rgb(238, 246, 253)`, Featured anchor lands at 74px
  vs rail bottom 59px, no `.wall-panel` in the DOM, strip background
  transparent, marquee measured sliding (−78px → −123px in 1.2s), 0px
  overflow, zero console errors. Legacy suites re-run green: e2e 12/12,
  e2e-sky 33/33 (one `.wall-panel` scroll-target selector updated to
  `.trend-strip`), e2e-paid 36/36. Screenshots `sticky-home-top-1440.png`,
  `sticky-home-scrolled-1440.png`, `sticky-home-scrolled-390.png`,
  `sticky-trending-strip.png` — reviewed: the scrolled view shows only
  the slim rail pinned over the Featured shelf; the strip reads light,
  tiles floating on the wash.

---

## Addendum — Download gateway + direct-file audit (2026-12-02)

Owner's complaint: clicking Download appeared to send visitors away to
other websites; he wanted downloads to happen "from our website". We do
not host or mirror any file (makers' terms; paid software is
account-bound), so this release delivers the honest maximum: our own
download gateway in front of the makers' files, direct-file URLs
wherever a genuine one exists, and plainly honest buttons for paid
titles.

- **Backup first:** branch `backup-2026-12-02-pre-gateway` at c3caffe +
  archive `backups/softbazaar-pre-gateway-2026-12-02.tar.gz`.
- **Gateway:** new route `app/get/[slug]/route.js` — resolves the slug
  through the same catalog data layer as the pages
  (`getSoftwareBySlug`, active entries only) and answers **302** to the
  entry's official `downloadUrl`; unknown/inactive slug → **404**.
  A shared `downloadHref()` / `downloadLabel()` pair in
  `components/SoftwareCard.js` now drives every action button: free
  titles (cards, Featured rows, detail pages) point at `/get/<slug>`
  with the label "Download"; the file itself is still served by the
  developer's own servers.
- **Direct-file audit (all 205 URLs):** every catalog URL classified
  FILE vs PAGE with `curl -sIL` (file content-type / content-disposition
  / file-extension path). Before: **3 FILE / 202 PAGE**. For each free
  PAGE title the maker's genuine direct file was researched — official
  "latest" redirect endpoints (Mozilla, Google, Microsoft, Discord,
  Zoom, Steam, Plex and JetBrains APIs, Signal's latest.yml), the
  maker's official GitHub release assets (47 titles), KDE/Apache/GIMP
  mirror listings, and vendor CDNs — and swapped in **only** after the
  candidate itself verified as a file (HTTP 200 + file headers).
  **118 free titles swapped; after: 121 FILE / 84 PAGE** (the 84 =
  62 free titles whose makers publish no genuine direct file + all 22
  paid titles, which are never swapped — their account/trial flow is the
  download path by design). Full record, with a per-title reason for
  every title left on a page, in `catalog-parts/download-audit.tsv`;
  swapped slugs were also re-logged in `catalog-parts/verification.json`.
  The two titles the owner had flagged check out as expected:
  **Lightworks** (installer issued only after a free lwks.com account —
  no public direct file exists) and **Cobian Reflector** (Cobian
  publishes no direct file URL; final version 2.7.20, 2024) keep their
  page URLs, with the reason recorded.
- **Honest paid buttons:** paid entries (cards + detail) now read
  **"Get from official site"** / "Get <name> from the official site" and
  link straight to the maker's page — no gateway, no disguise. Detail
  pages keep their paid note. The promise band's wording was adjusted
  by one clause so it stays literally true under the gateway ("Every
  Download button brings you the developer's own file, straight from
  their servers and untouched"); the detail-page line "Official
  download from the developer" is unchanged and still true.
- **Fixes found on the way (client-eye):** the longer honest labels
  overflowed twice — the paid detail button at 390px (52px page
  overflow; `.dl-btn.big` now wraps) and the paid card button beside
  the wide trial badge (`.card-bottom` now wraps, button drops to its
  own right-aligned line). Both caught by re-running the legacy suites
  + screenshot review, both fixed and re-verified.
- **Tests:** `npm test` **5,575 passed / 0 failed** (8 new gateway/audit
  guards). Production build clean. New Playwright gate
  `tests/e2e-gateway.py`: **21/21** — gateway 302 + exact VideoLAN
  Location, 404 for unknown slug, gateway serving Chrome's audited
  MSI, free card/featured/detail hrefs under `/get/`, paid card +
  detail labels and direct microsoft.com hrefs, 0px overflow at
  1440 + 390, zero console errors. Legacy suites all green after the
  fixes: e2e **12/12** (one assertion updated to the new gateway
  contract), e2e-paid **36/36**, e2e-sky **33/33**, e2e-sticky **14/14**.
  Screenshots `gateway-free-card.png`, `gateway-paid-card.png`,
  `gateway-detail-free.png`, `gateway-detail-paid.png` — reviewed.
- **Not pushed** — parent verifies live by content after pushing.

---

## Addendum — Owner section picks: Ticker Tape + Pick Rail + shelves band removed (2026-12-02)

- **Backup first:** branch `backup-2026-12-02-pre-sections` at
  pre-change main (a275674) + archive
  `~/workspace/vibe-builder-library/backups/softbazaar-pre-sections-2026-12-02.tar.gz`.
- **Trending → T5 "Ticker Tape"** (ported faithfully from the coded
  preview the owner picked, `softbazaar-section-previews/dir-t5`): the
  borderless marquee strip is replaced by one slim full-bleed strip
  with 3px double rules top and bottom on a translucent white wash.
  Each tick is a 38px tile with the app's **name printed beside it**,
  followed by a tangerine dot separator; the loop runs at 46s (was
  58s). The proven mechanics are unchanged — `getTrending()` data,
  set ×2 seamless loop, hover/focus pause, ticks link to their detail
  pages, the duplicate set is aria-hidden and out of the tab order,
  and under `prefers-reduced-motion` the tape stills into a swipeable
  strip. The "Trending on SoftBazaar" label rides at the strip's
  start, with the "Updated weekly" note at the right.
- **Featured → F2 "Pick Rail"** (preview `dir-f2`): the two-column
  panel of 18 wide rows is replaced by ONE horizontal scroll-snap
  rail of rich vertical cards (64px tile, name, two-line tagline,
  licence badge, action pill), with edge fades and round prev/next
  arrows in the shelf head that page the rail by 516px. New client
  shell `components/PickRail.js` owns the arrows and mouse
  drag-to-scroll (a drag past 6px swallows its ending click, so cards
  never open mid-drag); touch and trackpad use the rail's native
  overflow. The cards are server-rendered with the shared tile, badge
  and gateway helpers — free titles keep "Download" via `/get/<slug>`,
  paid titles keep "Get from official site". The section heading
  stays "Featured" with its live count. No vertical scroll cost.
- **"Browse the shelves" removed:** the homepage category-tile band
  (15 tiles) is deleted — it duplicated the chip rail. The chip rail
  now carries `id="categories"`, so the header's Categories link lands
  on the rail itself (the store's real category index) instead of a
  dead anchor; `#featured` / `#top-shelves` keep their 74px
  scroll-margin below the pinned rail. Category pages, the rail's
  route-derived active chip, and every other surface are untouched,
  as are the gateway links, paid buttons, badges, sticky rail and
  sky gradient.
- **Fix found on the way (client-eye, via the new gate):** the tape
  tile first rendered at 44px, not 38px — `.tile.sm` ties `.tick .tile`
  on specificity and sits later in the stylesheet. The tape rule is
  now `.tick .tile.sm`, and the release gate measures the rendered
  tile so it cannot drift again.
- **Tests:** `npm test` **5,583 passed / 0 failed** (9 new section
  guards; the stale "trend-strip" guard replaced). Production build
  clean. New Playwright gate `tests/e2e-sections.py`: **28/28** —
  tape present with names beside tiles and measured sliding (94px in
  1.2s), 3px double rules, 40 ticks + 40 dots, pick rail holding all
  18 featured titles with correct button labels (16 gateway / 2 paid),
  arrows paging both ways, mouse drag scrolling without navigating,
  no "Browse the shelves" in the DOM, Categories anchor landing on
  the pinned rail, reduced-motion tape still + swipeable, 0px
  overflow at 1440 + 390, zero console errors. Legacy suites updated
  to the new selectors where the design changed under them and all
  re-run green: e2e **12/12**, e2e-sky **34/34**, e2e-sticky **14/14**,
  e2e-paid **36/36**, e2e-gateway **21/21**. Screenshots
  `sections-home-top-1440.png`, `sections-tape-1440.png`,
  `sections-featured-rail-1440.png`, `sections-home-full-1440.png`,
  `sections-home-390.png` — reviewed client-eye.
- **Not pushed** — parent verifies live by content after pushing.

## Feature expansion + item 14 (2026-12-02)

The owner's approved 13 features plus the same-tab download fix, built
in phases A–F on top of the sections release (backup branch
`backup-2026-12-02-pre-features`).

- **Visitor stores** (`lib/store.js`): submissions, reviews, download
  counts and subscribers as JSON files under `data/` — the same
  persistence class as the existing settings/catalog overrides
  (ephemeral on Vercel; resets on redeploy until a database is wired).
  Public APIs validate server-side (honeypot, length caps, email
  shape); admin APIs sit behind the existing session cookie.
- **Contact band** above the promise band with a purpose selector
  (request / report / general review), success in place; **/report**
  page pre-fills the band per title; admin **Inbox** lists everything.
- **Reviews**: per-title star + comment form, stored PENDING, admin
  **Reviews** queue approves/rejects; approved reviews render with the
  average; JSON-LD aggregateRating exists ONLY when ≥1 approved
  review exists. No seeded reviews anywhere.
- **Download counting** at the gateway (best-effort try/catch around
  the count; the 302 can never be broken by it); the admin dashboard
  shows the top-downloads table. Paid titles are not counted (they
  link straight out) — the table says so. Trending stays
  Featured-driven; counts power it later.
- **Alternatives**: a hand-mapped rivals table (lib/rivals.js, every
  slug test-verified) merged ahead of same-category titles.
- **Newsletter**: slim ink strip on the home page + the form on the
  Contact page; admin **Subscribers** view with CSV export. There is
  no sending integration (no account exists) — the copy says the
  letter is weekly and the list is the asset; nothing claims mail is
  sent today.
- **Newly Added** shelf: last 12 catalog entries (catalog order is
  addition order), so the 22 paid titles lead it today.
- **Guides** (/guides): three original guides (video editors, PDF
  tools, antivirus) whose picks and notes are grounded in each
  title's own catalog record. **Comparisons** (/compare): Chrome vs
  Firefox, VLC vs Kodi, LibreOffice vs Microsoft 365 — fact tables
  render live from catalog data, verdicts are original writing.
- **Search suggestions**: /api/suggest serves a slim index; the
  search box (hero + search page) shows name matches before category
  matches, full keyboard support, click opens the title.
- **Share row** on detail pages: WhatsApp share + copy link.
- **Fuller info**: version / fileSize / windowsVersions fields added
  to the schema, the detail page (rows render only when filled) and
  the admin form. A verification pass filled 54 versions, 47 sizes
  and 6 Windows ranges — every value from the maker's own URL, the
  maker's server headers, the maker's GitHub release metadata, or a
  plainly-worded official page; all sources recorded in
  catalog-parts/info-verification.json and guarded by tests. The
  remaining titles stay blank on purpose.
- **PWA**: manifest (192/512/maskable icons generated from the brand
  mark, sky theme colour), Apple web-app meta, and a conservative
  service worker — cache-first for icons/static, network-first for
  pages, and it never intercepts /get/, /api/ or /admin.
- **Item 14 — same-tab downloads**: the gateway audit's final
  classification is persisted on every entry as `directFile`
  (121 FILE / 84 PAGE, test-guarded against the TSV). Free FILE
  titles' buttons now navigate in the same tab to /get/<slug> — the
  file downloads in the background and the visitor never leaves the
  page. Free PAGE titles keep target="_blank" (same-tab would close
  the store); paid buttons are unchanged. A misplacement bug in the
  first data pass (58 flags shifted by one entry) was caught by
  verification against the TSV, fixed, and is now a permanent test
  guard.
- **Fix found on the way:** the Newly Added shelf put the long paid
  buttons into the narrow 390px home grid for the first time and they
  pushed 21px past the card edge; card buttons now take the full row
  and wrap their label at ≤640px.
- **Tests:** `npm test` **6,076 passed / 0 failed** (new guards:
  directFile↔audit for all 205 entries, rivals/guides/comparisons
  reference only real slugs, every filled info field matches its
  source log, manifest + worker shape, store/API file presence,
  pending-by-default reviews, aggregate gating). Production build
  clean. New Playwright gate `tests/e2e-features.py`: **52/52** —
  band request + report + review + newsletter submitted through the
  real UI and found in the admin Inbox / Reviews queue / Subscribers
  (+ CSV), review approved and republished with aggregate markup,
  gateway counting verified before/after, item-14 button targets
  asserted for FILE, PAGE and paid titles, alternatives, verified
  info rows, guides + comparisons, suggestion click + keyboard
  flows, manifest + service-worker registration, 0px overflow at
  1440 + 390 on all new surfaces, zero console errors. Legacy suites
  re-run green: e2e **12/12** (its "Similar software" check updated
  to the owner-approved "Alternatives to" heading), e2e-sky **34/34**,
  e2e-paid **36/36**, e2e-sticky **14/14**, e2e-gateway **21/21**,
  e2e-sections **28/28**. Screenshots `features-*.png` — reviewed
  client-eye.
- **Not pushed** — parent verifies live by content after pushing.

## Expansion round — beyond PC software (2026-12-04, commit eecd9f3, LIVE)

Owner's order after a friend's review ("PC-only is not enough — everything
in one place"): the store grew three new shelves and a free-games page,
on the hard legal line — official sources only, nothing hosted/mirrored.

- **Catalogue 205 → 260:** +32 Android Apps (20 F-Droid listings +
  Mozilla/Signal official pages + 12 official Play/store listings),
  +12 Browser Extensions (Chrome Web Store / Firefox Add-ons),
  +11 Web Tools (official sites). Every URL script-verified HTTP 200;
  verification.tsv/json + download-audit.tsv extended (all new rows
  PAGE class — the gateway hands visitors to the official listing).
  55/55 real icons (249/260 = 95.8% overall); Signal + Firefox-Android
  icons replaced after a contact-sheet review caught bad scrapes.
  Paid count unchanged (22), featured unchanged (18).
- **Integration:** categories + chip rail (Android second), platform
  badges on cards/details, platform filters, per-shelf metadata,
  honest button verbs ("Get … on the official store" / "Open …" for
  web tools), admin sees the new shelves through the same catalogue
  flow; Neon untouched (catalogue document still not seeded, by design).
  Search gained the closest-category-name rule ("browser" → Browsers,
  "browser extension" → the new shelf).
- **/free-games:** Epic / Steam / GOG official hubs + original
  how-each-works guide; sitemap + footer. **Comparisons 3 → 6**
  (Photoshop vs GIMP, Premiere Pro vs DaVinci Resolve, WinRAR vs 7-Zip).
- **Homepage:** hero "Software for your PC and phone", "Now on Android
  too" spotlight shelf, "Beyond the PC" band; promise band still last.
- **Tests:** unit **7,859/0**; new tests/e2e-expansion.py **38/38**;
  all existing suites green (e2e 12/12, features 52/52, sections 28/28,
  gateway 21/21, paid 36/36, sky 34/34, retest 29/29, sticky 14/14).
- **Live-verified by content:** pill 260; category counts 32/12/11;
  /get/whatsapp-android → 302 Play; sitemap 297 URLs (260 software);
  TTFB 0.68s. Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-expansion.md
- Skips: remove.bg dropped (redirects to a Canva sunset page) → Pixlr;
  Bitwarden-Android via Play (F-Droid listing 404); Epic hub URL not
  machine-verifiable from this network (403/tunnel) — canonical
  official address linked as-is.

## Platform split + owner corrections (2026-12-04, commit 9e8face, LIVE)

- **Split:** homepage + /all default to PC only (zero Android titles
  rendered); Android moved to its own storefront at /android with 8
  Android categories (androidCategory field on all 32 apps);
  /all?platform=android toggles strictly; search groups results by
  platform; header pill counts per platform ("217 PC titles · 32
  Android apps"); /category/android-apps 307s to /android.
- **Web Tools removed:** 11 listings + category + chip + sitemap —
  catalog 260 → 249 (217 PC + 32 Android); the URLs 404. /free-games
  stays.
- **Buttons (owner's wording):** free = "Download" only; paid card =
  "Get" → detail page; paid detail = "Get from the official website"
  via /get/. Official-source claim lives once, in the promise band.
- **Commission-ready:** optional affiliateUrl (all empty) preferred by
  /get/ when set; conditional support note on every detail page.
- **Fix:** header row wraps ≤640px — the longer pill's 31px phone
  overflow is 0px now.
- **Tests:** unit 7,537/0; new e2e-platform-split 37/37; all existing
  suites green (expansion rewritten 40/40). Live-verified by content:
  counts, split, 404s, gateway 302s, sitemap 293 URLs, TTFB 0.66s.
  Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-platform-split.md

## Games sections (2026-12-04, commit 2a27171, LIVE)

- **What:** famous games added as two storefronts beside the software
  store — 30 PC games at /games and 19 Android games at
  /android/games. Catalog 249 → 298. Backup:
  branch `backup-2026-12-04-pre-games` + tar in the library.
- **Structure:** two-level switching everywhere — platform switch
  (PC/Android) over a new TypeSwitch (Software/Games on PC, Apps/Games
  on Android) on home, /android, both games pages and /all (which gains
  ?type=games views per platform). Games are data-only categories
  pc-games/android-games with a gameCategory genre field
  (lib/game-categories.js): PC genres Battle Royale, Action &
  Shooters, RPG, MOBA & Strategy, Sports & Racing, Sandbox & Life
  Sim, Casual & Party; Android genres Battle Royale, Action, RPG &
  Adventure, Casual & Puzzle, Sports & Racing, Strategy & Sandbox.
  Genre pages at /games/category/<slug> and
  /android/games/category/<slug>; /category/pc-games and
  /category/android-games 307 to the storefronts.
- **Separation kept:** home and /android stay software/app stores
  (games filtered from every shelf and count) with one curated shelf
  each — "Top PC Games" / "Top Android Games". Search groups results
  PC software / Android apps / Games; cards and detail pages carry a
  PC GAME / ANDROID GAME badge; game detail pages breadcrumb into the
  games storefronts, keep alternatives inside them, and use JSON-LD
  applicationCategory "Game". Header pill: "217 PC titles · 32
  Android apps · 49 games".
- **Legal line (unchanged, enforced by unit guards):** every game
  links only to its official store — Steam, Epic, Riot, EA/publisher
  sites, Google Play; nothing is hosted or mirrored. GTA VI is NOT
  listed (no PC version exists) and /games carries the honest warning
  about fake "GTA VI download" sites. All 49 URLs script-verified
  (Epic's two pages bot-wall scripts — canonical store pages,
  corroborated by search, recorded honestly in verification.json).
- **Icons & prices:** real icons for all 49 games (Google Play art,
  Steam capsules, Simple Icons brand SVGs, one vendor icon, one
  Steam-CDN art for Rocket League) — contact-sheet eyeballed;
  catalog-wide real-icon count 287/298. Researched prices for 12 paid
  games (Steam/Play list prices; sale prices noted in
  price-research.json); Minecraft PC listed without a price because
  minecraft.net exposes none in its page text.
- **Tests:** unit 9,066/0 (new games guard block; paid-software count
  scoped to 22, expansion guards scoped to their categories); new
  e2e-games 60/60; all existing suites green (e2e 12/12, sky 34/34,
  sticky 14/14, paid 38/38, gateway 21/21, sections 28/28, features
  53/53, retest 29/29, expansion 40/40, platform-split 37/37).
  0px overflow at 1280 + 390 on home, /games, /android/games and a
  game detail page. Live-verified by content: counts, genre pages,
  redirects, /get/ 302s (Epic/Steam/Play), search grouping, sitemap
  357 URLs, TTFB 0.86s on /games. Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-games.md
- Skips/notes: Stumble Guys uses its real Play package
  (com.kitkagames.fallbuddies — the guessed id 404s); Warzone is the
  free Call of Duty HQ Steam app, described as such; licence labels
  use the catalog vocabulary ("Paid"), with the official-store
  honesty carried by the button wording and copy.

## Games expansion + hero corrections (2026-12-04)

Owner reviewed the live games sections and ordered two things: the
hero/header counts announcements go, with the type switch moved under
the search bar; and many more famous games.

- **Hero/header corrections:** the header counts pill is removed
  entirely (Header renders brand + nav only; the layout no longer
  computes catalogue counts). The hero counts line ("N PC titles —
  free & paid" and its siblings) is removed from all four hero pages
  (home, /android, /games, /android/games), and the TypeSwitch now
  sits directly below the search bar in the spot it occupied; the
  platform switch at the top is untouched. The /all page-head prose
  no longer announces counts either. What remains is functional UI
  only: the catalogue browser's own listing count, search-result
  counts, and per-shelf category totals.
- **Catalog 298 → 446:** +86 PC games (116 total) and +62 Android
  games (81 total), every URL verified live against its official
  store before listing (Steam store pages + appdetails API for
  prices; Google Play listings), verify-or-drop throughout. New
  genres: PC Survival (11), Horror (4), Indie (6); Android
  MOBA & Strategy (10). Paid games now 89, with researched list
  prices for 73 of them (Steam appdetails `price_overview.initial`;
  Play `itemprop="price"`). Drops: GTA Trilogy Definitive Edition
  (the appid is GTA III alone — no Trilogy app exists), Real Racing 3
  and Rocket League Sideswipe (both delisted from Play). Real icons
  for all 148 new games (Steam header capsules, Play listing icons;
  Escape from Tarkov carries an honest unverified favicon fallback);
  catalog-wide real icons 435/446. Top Games shelves refreshed
  (Witcher 3 + Halo Infinite on PC; Mobile Legends + Honor of Kings
  on Android).
- **Tests:** unit 13,662/0 (pill/hero-stats now asserted absent,
  placement checks per hero page, thresholds ~100/~55, paid games
  89); e2e-games extended to 71/71 (bounding-box switch placement,
  new-genre pages exact, /get/ samples for Halo Infinite + Mobile
  Legends, full-catalogue /all games views via load-more); all other
  suites green (e2e 12/12, sky 34/34, sticky 14/14, paid 37/37,
  gateway 21/21, sections 28/28, features 53/53, retest 29/29,
  expansion 40/40, platform-split 37/37). Sitemap 509 URLs. Local
  note: a stale data/catalog.json override (298 entries, left by an
  earlier admin pass) was removed before testing — production never
  had it. Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-games-expansion.md

## Addendum — Green free badges, NEW pill, Trending chart (2026-12-04)

Owner picks from the hero-ideas preview, implemented exactly (nothing
else from the preview was taken):
- **Free in green.** Every free licence (Free / Open Source / Free
  version) now wears a solid green badge — white on the site's green
  (--good #1e7b34, 5.25:1 on white text) — via the shared LicenseBadge,
  so cards, pick rails, detail pages, search results and /all all
  agree. Paid badges keep their ink styling; button wording unchanged.
- **NEW pill.** The newly-added set (pickNewlyAdded moved into
  lib/software.js; getActiveSoftware flags its 12 members `isNew`)
  carries a small tangerine NEW pill with a slow shine sweep (CSS
  transform only, stilled under prefers-reduced-motion) on cards and
  detail pages. Nothing outside the set is badged.
- **Trending chart.** The T5 ticker tape is retired. Homepage and
  /android now show a ranked chart: big rank numbers 1–5, exactly
  five titles in one compact band (same getTrending data, top 5;
  Android runs the same mechanism via getTrendingAndroid — Featured
  flags first, then famous fillers). No sliding, no scroll-reveal,
  no late loading; the band wraps into stacked rows on mobile.
- Tests: unit 20,593/0; new e2e-badges-trending 29/29; all twelve
  other suites green (sections 29, sky 33, sticky 16, paid 38,
  deals 23, expansion 40, features 53, games 71, gateway 21,
  platform-split 37, retest 29, e2e 12). Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-badges-trending.md

## Addendum — Badge correction + ticker tape restored (2026-12-04)

Owner correction to the addendum above, implemented the same day —
two of its three items were over-applied:
- **Licence badges reverted.** The solid green badge is gone. Every
  licence label is back to its original styling (Open Source soft
  green tint, Free version tangerine tint, Paid ink, trial outline);
  the ONLY change is that the label whose text is exactly "Free"
  prints its text in green (`.badge.freetext { color: var(--good) }`
  — colour only, no fill, no shape change), via the shared
  LicenseBadge, so every surface agrees.
- **Ticker Tape restored.** The static Trending chart is retired
  again. The T5 tape (markup, CSS and 46s sideways loop restored
  verbatim) is back on the homepage via the shared
  components/TrendingTape.js, and /android now runs the same moving
  tape over getTrendingAndroid() (its five apps repeat inside the
  track so the loop stays seamless). The NEW pill is unchanged.
- Tests: unit 20,593/0; e2e-badges-trending rewritten for the
  corrected behaviour 35/35 (computed styles + measurable slide on
  both tapes); paid 38/38, sticky 15/15, sections 29/29, sky 35/35,
  features 53/53, games 71/71, platform-split 37/37, expansion 40/40,
  retest 29/29, deals 23/23, gateway 21/21, e2e 12/12. Full report:
  ~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-badge-fix.md

## Addendum — Hero promo video + famous-first shelf order (2026-12-04)

The approved promo video now plays in the homepage hero's top band
only (352px desktop / 292px mobile), behind the switch, eyebrow and
headline, dissolving into the Sky wash below the "Straight from the
developer" line via a CSS mask (solid to 52%, transparent at 88%)
plus a pale Sky veil; poster = the opening frame; reduced-motion
visitors get the still. The file shipped is a CRF-28 re-encode of the
approved cut: 4.14 MB → 2.40 MB at the same 720p, frame-compared
against the original (no visible loss under the veil). Other heroes
(/android, /games, /android/games) stay plain. Revert is one line:
remove `<HeroVideo />` from app/(store)/page.js.

Shelf order is now famous-first on both storefronts, display-only:
homepage shelves + chip rail share PC_SHELF_ORDER from
lib/categories.js (Video Editing first, Browsers 11th, Gaming last;
Browser Extensions rides behind Browsers); /android shelves + rail
share ANDROID_SHELF_ORDER from lib/android-categories.js
(Communication first, Browsers & App Stores last). Canonical category
arrays, slugs, footer, sitemap, admin and filters are untouched.

Tests (actual): unit 20,599/0 (6 new guards); new e2e-hero-video
22/22 (video present/playing/masked on home only, band heights,
reduced-motion still, exact shelf + rail sequences on both
storefronts, 0px overflow); all 13 pre-existing e2e suites green with
zero expectation changes. Full report:
~/workspace/vibe-builder-library/execution-reports/2026-12-04-softbazaar-hero-video.md
