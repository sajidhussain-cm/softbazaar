// ── Ranked search ─────────────────────────────────────────────────────────
// Dependency-free on purpose: the unit suite imports this module
// directly in plain Node (lib/software.js pulls in JSON catalogs,
// which Node ESM will not load unbundled). lib/software.js re-exports
// searchSoftware from here so callers keep one import site.
// Relevance tiers, best first (retest fix, 2026-12-02 — the old version
// was one flat substring filter, so "video editor" missed most editors
// and "browser" trailed off into description noise):
//   0  the title IS the query ("firefox")
//   1  the title contains the query / all its words
//   2  the query names the title's CATEGORY — directly ("browsers"),
//      or through the job-phrase map below ("video editor" → the whole
//      Video Editing shelf, "photo editor" → Photo & Design, …)
//   3  tagline / developer / features mention the query
//   4  description-only mentions — kept ONLY when the stronger tiers
//      found little, and capped, so a long tail of noise never buries
//      the real matches (the "browser" tail: QMPlay2, CCleaner, …).
// Within a tier, featured titles first, then A–Z.
const CATEGORY_PHRASES = [
  ["video-editing", ["video editor", "video editors", "video editing", "movie editor", "film editor"]],
  ["photo-design", ["photo editor", "photo editors", "photo editing", "image editor", "image editing", "picture editor"]],
  ["browsers", ["web browser", "internet browser"]],
  ["security-antivirus", ["anti virus", "anti-virus", "malware removal", "virus protection"]],
  ["pdf-tools", ["pdf editor", "pdf reader", "pdf viewer"]],
  ["audio-music", ["audio editor", "music player", "audio editing"]],
  ["programming-development", ["ide"]],
  ["screen-recording-streaming", ["screen recorder", "screen recording", "screen capture"]],
  ["download-internet", ["download manager", "torrent client"]],
  ["office-productivity", ["office suite", "word processor", "spreadsheet"]],
  ["communication", ["video call", "messaging app", "chat app"]],
  ["gaming", ["game launcher", "games launcher"]],
  ["cloud-backup", ["file backup", "cloud storage", "file sync"]],
  ["media-players", ["media player", "video player", "music player"]],
  ["system-utilities", ["file archiver", "uninstaller", "system cleaner"]],
  ["android-apps", ["android app", "android apps", "mobile app", "mobile apps", "phone app", "phone apps"]],
  ["browser-extensions", ["browser extension", "browser extensions", "chrome extension", "chrome extensions", "add-on", "add-ons", "addon"]],
  ["pc-games", ["pc game", "pc games", "computer game", "computer games", "video game", "video games"]],
  ["android-games", ["android game", "android games", "mobile game", "mobile games", "phone game", "phone games"]],
];

function categoryForPhrase(needle) {
  for (const [slug, phrases] of CATEGORY_PHRASES) {
    if (phrases.includes(needle)) return slug;
  }
  return null;
}

export function searchSoftware(list, q, categoryNameOf) {
  const needle = String(q || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!needle) return [];
  const words = needle.split(" ");
  const phraseCategory = categoryForPhrase(needle);
  // When several category names contain the query ("browser" matches
  // both "Browsers" and "Browser Extensions"), only the closest —
  // shortest — name counts as a category match: the plain shelf wins
  // and the compound shelf does not hijack its results. The compound
  // shelf is still found by its own phrases ("browser extension") and
  // by multi-word queries, which must match every word.
  const catNameOf = (entry) =>
    (categoryNameOf ? categoryNameOf(entry.category) : entry.category)
      .toLowerCase()
      .replace(/-/g, " ");
  const needleCats = [...new Set(list.map(catNameOf))].filter((n) =>
    n.includes(needle)
  );
  const closestLen = needleCats.length
    ? Math.min(...needleCats.map((n) => n.length))
    : Infinity;
  const tiers = [[], [], [], [], []];
  for (const s of list) {
    const name = s.name.toLowerCase();
    const catName = catNameOf(s);
    const inName = name.includes(needle) || words.every((w) => name.includes(w));
    const inCategory =
      s.category === phraseCategory ||
      (catName.includes(needle) && catName.length === closestLen) ||
      needle === s.category.replace(/-/g, " ") ||
      (words.length > 1 && words.every((w) => catName.includes(w)));
    if (name === needle) tiers[0].push(s);
    else if (inName) tiers[1].push(s);
    else if (inCategory) tiers[2].push(s);
    else if (
      [s.tagline, s.developer, ...(s.features || [])]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    )
      tiers[3].push(s);
    else if (s.description.toLowerCase().includes(needle)) tiers[4].push(s);
  }
  const byRank = (a, b) =>
    Number(b.featured || false) - Number(a.featured || false) ||
    a.name.localeCompare(b.name);
  tiers.forEach((t) => t.sort(byRank));
  const core = [...tiers[0], ...tiers[1], ...tiers[2]];
  // The mention tiers (tagline/features, then description) round out a
  // thin result set; when the name/category tiers already answer the
  // query well, they are capped hard so the tail can never bury the
  // real matches — "browser" used to trail 10 description-noise rows
  // (CCleaner, DBeaver, a download manager…) behind the 12 browsers.
  if (core.length >= 10) return [...core, ...tiers[3].slice(0, Math.max(0, 16 - core.length))];
  const strong = [...core, ...tiers[3]];
  const tail = tiers[4].slice(0, Math.max(0, 12 - strong.length));
  return [...strong, ...tail];
}

