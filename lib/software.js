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
import storeStats from "./store-stats.json";
import pcStats from "./pc-stats.json";
import iconManifest from "../catalog-parts/icon-manifest.json";
import { dbEnabled, getDocument, putDocument } from "./db.js";
import { getDownloadCounts, getReviews } from "./store.js";
import { categoryBySlug } from "./categories.js";
import {
  androidCategoryBySlug,
  isAndroidEntry,
  isPcEntry,
} from "./android-categories.js";
import { gameCategoryName, isGameEntry } from "./game-categories.js";

const LOCAL_FILE = path.join(process.cwd(), "data", "catalog.json");

// House copy style: no em dashes in store copy. The shipped catalog
// already follows it, but an older admin-saved catalog (database or
// data/catalog.json) can still carry them in taglines, descriptions
// and feature lists, so those fields are cleaned as they are read.
const cleanCopy = (s) =>
  typeof s === "string" ? s.replace(/\s*—\s*/g, ", ").replace(/,\s*,/g, ",") : s;

function normalize(entry) {
  const rec = iconManifest[entry.slug];
  entry = {
    ...entry,
    tagline: cleanCopy(entry.tagline),
    description: cleanCopy(entry.description),
    features: Array.isArray(entry.features)
      ? entry.features.map(cleanCopy)
      : entry.features,
  };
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

// ── Real visitor stats (wishlist/sort/rich-card round, 2026-12-17) ─────
// Downloads = genuine /get gateway clicks counted by lib/store.js;
// rating = average of APPROVED visitor reviews only. A title with no
// clicks or no approved review simply carries 0 and the UI omits the
// element — numbers are never estimated or seeded.
const getEntryStats = cache(async () => {
  const stats = new Map();
  try {
    const [counts, reviews] = await Promise.all([
      getDownloadCounts(),
      getReviews(),
    ]);
    for (const [slug, count] of Object.entries(counts || {})) {
      if (Number(count) > 0)
        stats.set(slug, { downloads: Number(count), rating: 0, ratingCount: 0 });
    }
    for (const r of reviews || []) {
      if (r.status !== "approved" || !(Number(r.rating) > 0)) continue;
      const s = stats.get(r.slug) || { downloads: 0, rating: 0, ratingCount: 0 };
      s.rating =
        (s.rating * s.ratingCount + Number(r.rating)) / (s.ratingCount + 1);
      s.ratingCount += 1;
      stats.set(r.slug, s);
    }
  } catch {
    /* stats are decoration — never let them break the catalogue */
  }
  return stats;
});

// The human shelf name a card/detail shows ("Battle Royale",
// "Browsers", an Android shelf) — resolved once here so every surface
// agrees, including the /all browser which rewrites `category`.
function categoryLabelFor(entry) {
  if (isGameEntry(entry)) return gameCategoryName(entry.gameCategory);
  if (isAndroidEntry(entry))
    return androidCategoryBySlug(entry.androidCategory)?.name || "Android Apps";
  return categoryBySlug(entry.category)?.name || null;
}

export async function getActiveSoftware() {
  const all = await getCatalog();
  const active = all.filter((s) => s.active !== false);
  const fresh = new Set(
    pickNewlyAdded(
      active.filter((e) => isPcEntry(e) && !isGameEntry(e))
    ).map((e) => e.slug)
  );
  const stats = await getEntryStats();
  return active.map((e) => {
    const s = stats.get(e.slug);
    // Real public store figures (Google Play, checked 2026-12-17)
    // live in lib/store-stats.json, merged here so they show no
    // matter which catalog source (DB / file / shipped) is active.
    const store = storeStats.stats[e.slug] || {};
    // Real public figures for PC titles (Steam/Microsoft Store/
    // extension stores/GitHub/SourceForge/publisher reports, checked
    // 2026-12-17) live in lib/pc-stats.json — see its source note.
    const pub = pcStats.stats[e.slug] || null;
    return {
      ...e,
      ...store,
      publicStats: pub,
      isNew: fresh.has(e.slug),
      categoryLabel: categoryLabelFor(e),
      downloads: s?.downloads || 0,
      rating: s?.ratingCount ? Number(s.rating.toFixed(1)) : 0,
      ratingCount: s?.ratingCount || 0,
    };
  });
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
// The set feeds the homepage's T5 ticker tape (the moving row under
// the hero) and the 404 page's trending shelf. To change the set:
// toggle Featured in the admin panel. To change the fillers or the
// row length, edit TRENDING_FILL / TRENDING_LIMIT here.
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
// carry the tape until the owner flags some in /admin).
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
