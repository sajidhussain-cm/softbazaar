// Game genres for the two games sections. Games live in the catalog under
// the data-only top-level categories "pc-games" and "android-games" (the
// same pattern Android apps use with "android-apps" + androidCategory) and
// carry their genre in `gameCategory`. The games storefronts are /games
// and /android/games; software views filter games out via isGameEntry.

export const PC_GAME_CATEGORIES = [
  { slug: "battle-royale", name: "Battle Royale", blurb: "Last player or squad standing wins — the biggest shooters on the planet." },
  { slug: "action", name: "Action & Shooters", blurb: "Tactical FPS, hero shooters and co-op action with serious skill ceilings." },
  { slug: "rpg", name: "RPG", blurb: "Open worlds, deep builds and hundreds of hours of story." },
  { slug: "survival", name: "Survival", blurb: "Gather, build, eat — and make it through the night." },
  { slug: "horror", name: "Horror", blurb: "Jump scares, dread and things that hunt you in the dark." },
  { slug: "moba-strategy", name: "MOBA & Strategy", blurb: "Five-versus-five strategy at the highest competitive level." },
  { slug: "sports-racing", name: "Sports & Racing", blurb: "Football, rocket-powered cars and arcade racing." },
  { slug: "sandbox-life", name: "Sandbox & Life Sim", blurb: "Build, farm, create and live another life." },
  { slug: "indie", name: "Indie", blurb: "Small teams, big ideas — the indie hits everyone talks about." },
  { slug: "casual-party", name: "Casual & Party", blurb: "Easy to start, hard to stop — best with friends." },
];

export const ANDROID_GAME_CATEGORIES = [
  { slug: "battle-royale", name: "Battle Royale", blurb: "Drop in, loot up and be the last one standing." },
  { slug: "action", name: "Action", blurb: "Fast multiplayer action built for touchscreens." },
  { slug: "rpg-adventure", name: "RPG & Adventure", blurb: "Big worlds and long adventures on your phone." },
  { slug: "moba-strategy", name: "MOBA & Strategy", blurb: "Five-versus-five MOBAs and card battlers built for ranked queues." },
  { slug: "casual-puzzle", name: "Casual & Puzzle", blurb: "Pick-up-and-play games for any spare minute." },
  { slug: "sports-racing", name: "Sports & Racing", blurb: "Football and arcade racing, pocket-sized." },
  { slug: "strategy-sandbox", name: "Strategy & Sandbox", blurb: "Build villages, battle with cards and create worlds." },
];

const NAMES = {};
for (const c of [...PC_GAME_CATEGORIES, ...ANDROID_GAME_CATEGORIES]) NAMES[c.slug] = c.name;

export function gameCategoryName(slug) {
  return NAMES[slug] || slug;
}

export function pcGameCategoryBySlug(slug) {
  return PC_GAME_CATEGORIES.find((c) => c.slug === slug) || null;
}

export function androidGameCategoryBySlug(slug) {
  return ANDROID_GAME_CATEGORIES.find((c) => c.slug === slug) || null;
}

export function isPcGame(entry) {
  return entry?.category === "pc-games";
}

export function isAndroidGame(entry) {
  return entry?.category === "android-games";
}

export function isGameEntry(entry) {
  return isPcGame(entry) || isAndroidGame(entry);
}

// "pc" | "android" for a game entry (mirrors platformOf in the split).
export function gamePlatformOf(entry) {
  return isAndroidGame(entry) ? "android" : "pc";
}
