// ── Software catalog data layer ────────────────────────────────────────────
// The shipped catalog lives in lib/catalog-data.json (researched and
// link-verified — see catalog-parts/verification.json). When the owner edits
// the catalog in /admin, the full edited catalog is written to
// data/catalog.json and takes over from the shipped one. On hosts with an
// ephemeral filesystem (Vercel) those edits persist until the next redeploy
// unless a database store is wired in; the shape is store-agnostic.
//
// This module is server-only. Client components receive entries as props.
import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import baseCatalog from "./catalog-data.json";
import iconManifest from "../catalog-parts/icon-manifest.json";
import { dbEnabled, getDocument, putDocument } from "./db.js";
import { isAndroidEntry, isPcEntry } from "./android-categories.js";
import { isGameEntry } from "./game-categories.js";

const LOCAL_FILE = path.join(process.cwd(), "data", "catalog.json");

function normalize(entry) {
  const rec = iconManifest[entry.slug];
  return {
    active: true,
    featured: false,
    platforms: ["Windows"],
    features: [],
    // Optional affiliate link (commission setup, 2026-12-04): when a
    // title one day carries an affiliateUrl, the /get gateway prefers
    // it; while it is empty the gateway uses the official downloadUrl
    // exactly as always. No entry ships with one set today.
    affiliateUrl: "",
    ...entry,
    // Real product icon (local file) resolved by tests/fetch-icons.py;
    // null → the designed monogram fallback tile renders instead.
    icon: rec && rec.file ? rec.file : null,
  };
}

export const getCatalog = cache(async () => {
  if (dbEnabled()) {
    try {
      const doc = await getDocument("catalog");
      if (Array.isArray(doc) && doc.length) return doc.map(normalize);
    } catch {
      /* database unreachable — fall through to the file store */
    }
  }
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) return parsed.map(normalize);
  } catch {
    /* no local override — fall through to the shipped catalog */
  }
  return baseCatalog.map(normalize);
});

export async function saveCatalog(entries) {
  const clean = entries.map(normalize);
  if (dbEnabled()) {
    await putDocument("catalog", clean);
    return clean;
  }
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(clean, null, 2) + "\n", "utf8");
  return clean;
}

// ── The newly-added set ────────────────────────────────────────────────────
// The homepage's "Newly added" shelf and the NEW card badge share ONE
// set, computed here so every surface agrees: the newest PC software
// titles by the `added` date (catalog order breaks ties, newest
// appends last), with an honest mix enforced — if the latest dozen
// would be nearly all paid, the newest free arrivals take some of the
// slots, so the set shows what is fresh across the whole store, not
// one batch. getActiveSoftware flags the set's members `isNew`, so
// cards badge consistently on shelves, categories, /all, search and
// detail pages without badging the whole catalog.
const isPaidLicense = (license) =>
  typeof license === "string" && license.startsWith("Paid");

export function pickNewlyAdded(all, count = 12) {
  const byNewest = all
    .map((e, i) => ({ e, i }))
    .sort((x, y) =>
      String(y.e.added || "").localeCompare(String(x.e.added || "")) || y.i - x.i
    )
    .map(({ e }) => e);
  const picked = byNewest.slice(0, count);
  const freeIn = picked.filter((e) => !isPaidLicense(e.license)).length;
  if (freeIn < 4) {
    const pickedSlugs = new Set(picked.map((e) => e.slug));
    const newestFree = byNewest.filter(
      (e) => !isPaidLicense(e.license) && !pickedSlugs.has(e.slug)
    );
    let need = 4 - freeIn;
    for (let i = picked.length - 1; i >= 0 && need > 0; i--) {
      if (isPaidLicense(picked[i].license)) {
        picked[i] = newestFree.shift();
        need--;
      }
    }
  }
  return picked;
}

export async function getActiveSoftware() {
  const all = await getCatalog();
  const active = all.filter((s) => s.active !== false);
  const fresh = new Set(
    pickNewlyAdded(
      active.filter((e) => isPcEntry(e) && !isGameEntry(e))
    ).map((e) => e.slug)
  );
  return active.map((e) => ({ ...e, isNew: fresh.has(e.slug) }));
}

export async function getSoftwareBySlug(slug) {
  const all = await getActiveSoftware();
  return all.find((s) => s.slug === slug) || null;
}

export async function getByCategory(categorySlug) {
  const all = await getActiveSoftware();
  return all.filter((s) => s.category === categorySlug);
}

export async function getFeatured() {
  const all = await getActiveSoftware();
  return all.filter((s) => s.featured);
}

// ── The trending set ───────────────────────────────────────────────────────
// Data-driven, in this order:
//   1. every title flagged Featured (catalog order) — the owner controls
//      these from /admin/software with the Featured toggle, no code edit;
//   2. well-known fillers from TRENDING_FILL below, until the set holds
//      TRENDING_LIMIT titles.
// The set feeds the homepage's ranked Trending chart (top 5 only,
// owner pick 2026-12-04, replacing the T5 ticker tape) and the 404
// page's trending shelf. To change the set: toggle Featured in the
// admin panel. To change the fillers, edit TRENDING_FILL here.
const TRENDING_FILL = [
  "capcut-desktop",
  "telegram-desktop",
  "zoom",
  "microsoft-edge",
  "canva",
  "epic-games-launcher",
];
export const TRENDING_LIMIT = 20;

export async function getTrending(limit = TRENDING_LIMIT) {
  const all = await getActiveSoftware();
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  const out = [];
  const seen = new Set();
  for (const e of all) {
    if (e.featured && !seen.has(e.slug)) {
      out.push(e);
      seen.add(e.slug);
    }
  }
  for (const slug of TRENDING_FILL) {
    if (out.length >= limit) break;
    const e = bySlug.get(slug);
    if (e && !seen.has(slug)) {
      out.push(e);
      seen.add(slug);
    }
  }
  return out.slice(0, limit);
}

// The Android storefront's trending set runs on the same mechanism —
// Featured flags first, then famous fillers — over the Android apps
// only (no Android title carries a Featured flag yet, so the fillers
// carry the chart until the owner flags some in /admin).
const TRENDING_FILL_ANDROID = [
  "whatsapp-android",
  "easypaisa",
  "jazzcash",
  "tiktok-android",
  "daraz-android",
];

export async function getTrendingAndroid(limit = 5) {
  const all = await getActiveSoftware();
  const apps = all.filter((e) => isAndroidEntry(e));
  const bySlug = new Map(apps.map((s) => [s.slug, s]));
  const out = [];
  const seen = new Set();
  for (const e of apps) {
    if (e.featured && !seen.has(e.slug)) {
      out.push(e);
      seen.add(e.slug);
    }
  }
  for (const slug of TRENDING_FILL_ANDROID) {
    if (out.length >= limit) break;
    const e = bySlug.get(slug);
    if (e && !seen.has(slug)) {
      out.push(e);
      seen.add(slug);
    }
  }
  return out.slice(0, limit);
}

export { searchSoftware } from "./search.js";

export { tileInitials } from "./initials.js";
