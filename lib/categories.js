// ── Store shelves ──────────────────────────────────────────────────────────
// The category list is fixed in code (slugs are URLs); the catalog in
// lib/catalog-data.json assigns every title to exactly one of these.
export const CATEGORIES = [
  { slug: "browsers", name: "Browsers", blurb: "Fast, private ways to browse the web — from the big names to independent projects that put you in control of your data." },
  { slug: "media-players", name: "Video Players & Media", blurb: "Players that open anything you throw at them — every format, every codec, no fuss and no extra downloads." },
  { slug: "video-editing", name: "Video Editing", blurb: "Cut, trim and publish video — from quick free trims to the full professional timeline editors." },
  { slug: "photo-design", name: "Photo & Design", blurb: "Edit photos, draw, design and lay out pages with tools that professionals genuinely use every day." },
  { slug: "office-productivity", name: "Office & Productivity", blurb: "Documents, spreadsheets, notes and focus — from a complete free office to Microsoft 365 itself." },
  { slug: "pdf-tools", name: "PDF Tools", blurb: "Read, create, merge, split and sign PDFs with small, honest tools." },
  { slug: "audio-music", name: "Audio & Music", blurb: "Record, edit, produce and simply enjoy music — free players and editors, plus the big-name studios." },
  { slug: "security-antivirus", name: "Security & Antivirus", blurb: "Keep the machine and your passwords safe: scanners, encryption and password managers." },
  { slug: "system-utilities", name: "System Utilities", blurb: "The toolbox shelf — archivers, search, cleanup and little programs that fix big annoyances." },
  { slug: "download-internet", name: "Download & Internet Tools", blurb: "Download managers, torrent clients and network tools for moving files properly." },
  { slug: "communication", name: "Communication", blurb: "Chat, calls, meetings and email — stay in touch on every platform." },
  { slug: "gaming", name: "Gaming", blurb: "Launchers, libraries and emulators for the games you already own." },
  { slug: "programming-development", name: "Programming & Development", blurb: "Editors, IDEs and developer tools — the same kit the professionals start with." },
  { slug: "screen-recording-streaming", name: "Screen Recording & Streaming", blurb: "Record your screen, capture clips and stream live — studio-grade tools for every budget." },
  { slug: "cloud-backup", name: "Cloud & Backup", blurb: "Sync your files and keep a second copy of everything that matters." },
  { slug: "android-apps", name: "Android Apps", blurb: "The apps your phone deserves — famous names from Google Play and open-source picks from F-Droid, every one linked to its official listing. Nothing is hosted or mirrored here." },
  { slug: "browser-extensions", name: "Browser Extensions", blurb: "Small add-ons that make Chrome and Firefox faster, quieter and more private — each linked to its official store page." },
  // Games live on their own storefronts (/games and /android/games) with
  // genres in lib/game-categories.js; like android-apps they are excluded
  // by slug wherever software categories are listed.
  { slug: "pc-games", name: "PC Games", blurb: "PC games live on the games storefront." },
  { slug: "android-games", name: "Android Games", blurb: "Android games live on the Android games storefront." },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug) || null;

// ── Display order: famous first (owner, 2026-12-04) ─────────────────────
// The shelves and the chip rail present the PC categories in THIS
// order — the famous shelves a visitor comes for open the page, and
// Browsers (the shelf everyone already has) moves down with System
// Utilities and the rest of the toolbox. Browser Extensions, which
// the owner's list did not name, rides directly behind Browsers, its
// parent shelf. The canonical CATEGORIES array above is NOT reordered:
// slugs (URLs), the footer, the sitemap, the admin and the /all filter
// keep their existing sequence — only the two display surfaces that
// visitors scroll (homepage shelves + chip rail) use this order, and
// both read it from here so they can never drift apart.
export const PC_SHELF_ORDER = [
  "video-editing",
  "programming-development",
  "photo-design",
  "office-productivity",
  "screen-recording-streaming",
  "communication",
  "security-antivirus",
  "media-players",
  "audio-music",
  "pdf-tools",
  "browsers",
  "browser-extensions",
  "system-utilities",
  "download-internet",
  "cloud-backup",
  "gaming",
];

export const pcCategoriesInShelfOrder = () =>
  PC_SHELF_ORDER.map((slug) => categoryBySlug(slug)).filter(Boolean);
