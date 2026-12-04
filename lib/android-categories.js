// ── Android store shelves ────────────────────────────────────────────────
// The Android apps live in their own storefront (/android) with their
// own shelves — the platform split (owner decision, 2026-12-04): PC
// software and Android apps are never mixed on one shelf. Every Android
// catalog entry keeps category "android-apps" (the platform shelf) and
// carries one of these slugs in its `androidCategory` field.
export const ANDROID_CATEGORIES = [
  { slug: "communication", name: "Communication", blurb: "Messaging, calls and email — the apps that keep you in touch, from the big names to open-source messengers." },
  { slug: "social", name: "Social & Community", blurb: "The social apps everyone carries — each linked to its official store listing." },
  { slug: "media-entertainment", name: "Media & Entertainment", blurb: "Video, music, podcasts and news readers for the phone in your pocket." },
  { slug: "photo-video", name: "Photo, Video & Design", blurb: "Shoot, cut and design on the phone itself — the mobile editors people actually use." },
  { slug: "maps-travel", name: "Maps & Travel", blurb: "Offline maps and navigation that respect your privacy — no account, no tracking." },
  { slug: "productivity", name: "Productivity & Learning", blurb: "Notes, files, reading and learning — get more out of the phone every day." },
  { slug: "tools-utilities", name: "Tools & Utilities", blurb: "The Android toolbox: password vaults, authenticators, file tools and a real terminal." },
  { slug: "browsers-stores", name: "Browsers & App Stores", blurb: "A browser that works for you — and F-Droid, the app store for free and open-source Android software." },
  { slug: "finance", name: "Finance & Banking", blurb: "Pakistan's wallets and bank apps — easypaisa, JazzCash, SadaPay and more — plus global money apps, all from their official Play listings." },
  { slug: "shopping", name: "Shopping", blurb: "Daraz, AliExpress, OLX and the stores Pakistan shops on — every listing links to the official app." },
  { slug: "health-fitness", name: "Health & Fitness", blurb: "Track activity, food, sleep and calm — the health apps people actually stick with." },
  { slug: "education", name: "Education & Learning", blurb: "Free courses, flashcards and homework help from Khan Academy, Coursera, Photomath and more." },
];

export const androidCategoryBySlug = (slug) =>
  ANDROID_CATEGORIES.find((c) => c.slug === slug) || null;

// ── Display order: famous first (owner, 2026-12-04) ─────────────────────
// Same rule as the PC shelves: the Android storefront's shelves and
// its chip rail present the categories in THIS order — Communication
// and Social open, Finance & Banking rides third, and Browsers & App
// Stores (the shelf everyone already has) closes the list. The
// canonical ANDROID_CATEGORIES array above keeps its order for the
// sitemap, the admin and the /all filter; the two display surfaces
// read the sequence from here so they stay in step.
export const ANDROID_SHELF_ORDER = [
  "communication",
  "social",
  "finance",
  "media-entertainment",
  "photo-video",
  "shopping",
  "productivity",
  "education",
  "health-fitness",
  "tools-utilities",
  "maps-travel",
  "browsers-stores",
];

export const androidCategoriesInShelfOrder = () =>
  ANDROID_SHELF_ORDER.map((slug) => androidCategoryBySlug(slug)).filter(Boolean);

export const isAndroidEntry = (entry) => entry.category === "android-apps";
export const isPcEntry = (entry) => entry.category !== "android-apps";
