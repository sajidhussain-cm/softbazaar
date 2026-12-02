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

const LOCAL_FILE = path.join(process.cwd(), "data", "catalog.json");

function normalize(entry) {
  const rec = iconManifest[entry.slug];
  return {
    active: true,
    featured: false,
    platforms: ["Windows"],
    features: [],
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

export async function getActiveSoftware() {
  const all = await getCatalog();
  return all.filter((s) => s.active !== false);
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

// ── The trending row (homepage marquee) ────────────────────────────────────
// The moving row under the hero is data-driven, in this order:
//   1. every title flagged Featured (catalog order) — the owner controls
//      these from /admin/software with the Featured toggle, no code edit;
//   2. well-known fillers from TRENDING_FILL below, until the row holds
//      TRENDING_LIMIT titles — needed so the loop stays wide enough to
//      slide seamlessly even if Featured flags are trimmed.
// To change the row: toggle Featured in the admin panel. To change the
// fillers or the row length, edit TRENDING_FILL / TRENDING_LIMIT here.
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

export function searchSoftware(list, q) {
  const needle = String(q || "").trim().toLowerCase();
  if (!needle) return [];
  return list.filter((s) =>
    [s.name, s.tagline, s.description, s.developer, s.category]
      .join(" ")
      .toLowerCase()
      .includes(needle)
  );
}

// Monogram tile initials, per DESIGN.md: acronyms render "Vl"-style
// (first letter up, rest down), multi-word names use the first letters of
// the first two words, single words use their first two letters.
export function tileInitials(name) {
  const clean = String(name || "?").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] || "?";
  if (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w))
    return w[0] + w.slice(1, 2).toLowerCase();
  return w.slice(0, 2).replace(/^./, (c) => c.toUpperCase());
}
