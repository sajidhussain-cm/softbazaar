// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes (2026-12-04):
//  - Strange Antiquities: Epic freeGamesPromotions endpoint —
//    discountPrice 0 against originalPrice 1799, promotion window
//    2026-12-03T16:00Z → 2026-12-10T16:00:00Z.
//  - Overclocked: GOG homepage giveaway (transfer-state endDate
//    2026-12-05T16:00:59+02:00); the game's own GOG page lists its
//    normal price as $14.99. Claimed via the homepage giveaway banner.
// Steam was checked the same day and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Strange Antiquities",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/en-US/p/strange-antiquities-e37660",
    normalPrice: "$17.99",
    endsAtISO: "2026-12-10T16:00:00Z",
    endsLabel: "Free until Thursday 10 December 2026, 9:00 pm Pakistan time",
    blurb:
      "The follow-up to Strange Horticulture: run an antique shop of arcane artefacts, identify each piece's powers and choose its buyer wisely. Claim it during its free week and it stays in your Epic library forever.",
    catalogSlug: null,
  },
  {
    title: "Overclocked: A History of Violence",
    store: "GOG",
    storeUrl: "https://www.gog.com/en/game/overclocked_a_history_of_violence",
    normalPrice: "$14.99",
    endsAtISO: "2026-12-05T14:00:59Z",
    endsLabel: "Free until Friday 5 December 2026, 7:01 pm Pakistan time",
    blurb:
      "A point-and-click psychological thriller about a psychiatrist treating five amnesiac patients after a storm. GOG's giveaway is claimed from the banner on the GOG homepage — and like everything on GOG, it is DRM-free, yours to keep.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 4 December 2026";
