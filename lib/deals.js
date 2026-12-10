// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Skull and Bones Deluxe Edition: Epic freeGamesPromotions
//    endpoint, checked live 2026-12-10 ~21:28 PKT — the only live
//    100%-off promotion, window 2026-12-10T16:00:00Z →
//    2026-12-17T16:00:00Z (Thu 17 Dec, 9:00 pm PKT). The endpoint's
//    vaulted-offer element reports price 0/0, so the normal price
//    ($39.99) was read from Epic's own store browse card for the same
//    edition ("Free, was $39.99, -100%. Sale ends 12/17/2026 at
//    9:00 PM GMT+5"), corroborated by Epic's free-games page
//    ("FREE NOW … Free Now - Dec 17").
//  - Strange Antiquities: expired 2026-12-10T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-10.
//  - GOG homepage re-checked 2026-12-10: no live homepage giveaway /
//    free-to-keep claim banner (hero carousel + sale promos only;
//    the only "Free" entries are permanently-free catalogue titles),
//    so no GOG card until a new giveaway is verified live.
//  - Epic's next slot ("Mystery Game 2 - Holiday Sale 2026") runs
//    2026-12-17T16:00:00Z → 2026-12-18T16:00:00Z — not live yet, so
//    it is mentioned only in the "Coming next" prose on /deals,
//    never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Skull and Bones Deluxe Edition",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/en-US/p/skull-and-bones--deluxe-edition",
    normalPrice: "$39.99",
    endsAtISO: "2026-12-17T16:00:00Z",
    endsLabel: "Free until Thursday 17 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Ubisoft's pirate adventure in its Deluxe Edition — the first mystery game of Epic's Holiday Sale 2026. Claim it during its free week and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 10 December 2026";
