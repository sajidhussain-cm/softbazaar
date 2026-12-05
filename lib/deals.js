// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Strange Antiquities: Epic freeGamesPromotions endpoint —
//    discountPrice 0 against originalPrice 1799, promotion window
//    2026-12-03T16:00Z → 2026-12-10T16:00:00Z. Re-verified live
//    2026-12-05 (endpoint still returns it as the only 100%-off
//    live offer; TerraScape is live at 70% off, not free).
//  - Overclocked: A History of Violence (GOG): expired
//    2026-12-05T14:00:59Z (7:01 pm PKT) and REMOVED 2026-12-05. GOG's
//    homepage re-checked the same evening: Overclocked is gone from
//    the page and the giveaway slot carries no new title (empty
//    endDate), so no replacement GOG card until a new giveaway is
//    verified live.
//  - Epic's next slot ("Mystery Game 1 - Holiday Sale 2026") starts
//    2026-12-10T16:00:00Z — not live yet, so it is mentioned only in
//    the "Coming next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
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
];

export const dealsCheckedLabel = "Offers verified live on 5 December 2026";
