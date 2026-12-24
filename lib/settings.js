// ── Site settings ──────────────────────────────────────────────────────────
// Everything the owner can change from /admin lives in one settings
// document: brand text, the announcement bar and the contact email.
// Storage follows the pattern of the owner's other sites: a local JSON
// file (data/settings.json) when present, otherwise the built-in defaults
// below. On hosts with an ephemeral filesystem (Vercel), edits persist
// until the next redeploy unless a database store is wired in.
//
// This module is server-only. Client components receive settings as props.
import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, CONTACT_EMAIL } from "./site";
import { dbEnabled, getDocument, putDocument } from "./db.js";

const LOCAL_FILE = path.join(process.cwd(), "data", "settings.json");

export function defaultSettings() {
  return {
    siteName: SITE_NAME,
    tagline: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    announcement: { enabled: false, text: "" },
    contactEmail: CONTACT_EMAIL,
    // Google AdSense publisher ID (e.g. "ca-pub-1234567890123456").
    // Empty = advertising fully off: ad slots render nothing at all.
    adsensePublisherId: "",
    footerNote:
      "Free and paid titles, honestly labelled, and every download comes directly from the developer's own servers: always the latest, safest version.",
  };
}

// House copy style: no em dashes in store copy, including brand text
// saved earlier through the admin panel.
const cleanCopy = (s) =>
  typeof s === "string" ? s.replace(/\s*—\s*/g, ", ") : s;

function mergeSettings(base, override) {
  if (!override || typeof override !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    if (override[key] === undefined) continue;
    if (
      typeof base[key] === "object" &&
      base[key] !== null &&
      !Array.isArray(base[key]) &&
      typeof override[key] === "object" &&
      override[key] !== null
    ) {
      out[key] = { ...base[key], ...override[key] };
    } else {
      out[key] = override[key];
    }
  }
  if (out.contactEmail === "sajidhussaing25@gmail.com") out.contactEmail = CONTACT_EMAIL;
  out.tagline = cleanCopy(out.tagline);
  out.description = cleanCopy(out.description);
  out.footerNote = cleanCopy(out.footerNote);
  if (out.announcement) out.announcement.text = cleanCopy(out.announcement.text || "");
  return out;
}

export const getSettings = cache(async () => {
  const defaults = defaultSettings();
  if (dbEnabled()) {
    try {
      const doc = await getDocument("settings");
      if (doc) return mergeSettings(defaults, doc);
    } catch {
      /* database unreachable — fall through to the file store */
    }
  }
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return mergeSettings(defaults, JSON.parse(raw));
  } catch {
    return defaults;
  }
});

export async function saveSettings(next) {
  const merged = mergeSettings(defaultSettings(), next);
  if (dbEnabled()) {
    await putDocument("settings", merged);
    return merged;
  }
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(merged, null, 2) + "\n", "utf8");
  return merged;
}
