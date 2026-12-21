// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Demonic Mahjong: Epic's free-games page + product page checked
//    live 2026-12-21 ~21:27 PKT — the only FREE NOW PC game,
//    "-100%", "Sale ends 12/22/2026 at 9:00 PM GMT+5", i.e. the
//    24-hour window 2026-12-21T16:00:00Z → 2026-12-22T16:00:00Z
//    (Tue 22 Dec, 9:00 pm PKT), the sixth Holiday Sale mystery
//    game. The product page's regional was-price read €15.29; the
//    normal US price on the card ($16.99) is the standard price
//    corroborated the same evening by multiple reports of the
//    live offer and the Steam list price.
//  - Graveyard Keeper: expired 2026-12-21T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-21 — Epic's store search showed it back
//    at a paid price the same evening.
//  - Circle Empires: GOG's 72-hour Winter Sale giveaway ended
//    2026-12-21T14:00:00Z (7:00 pm PKT) and was REMOVED
//    2026-12-21 — GOG's homepage checked live ~21:27 PKT showed
//    no giveaway banner and no replacement giveaway.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-22T16:00:00Z (Tue 22 Dec, 9:00 pm PKT) — not live
//    yet, so it is mentioned only in the "Coming next" prose on
//    /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Demonic Mahjong",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/demonic-mahjong-b2778d",
    normalPrice: "$16.99",
    endsAtISO: "2026-12-22T16:00:00Z",
    endsLabel: "Free until Tuesday 22 December 2026, 9:00 pm Pakistan time",
    blurb:
      "A roguelike deckbuilder built on mahjong tiles: master the tiles in your hand, craft powerful combinations and chase high scores through shadowy, superstition-soaked runs, the sixth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 21 December 2026";
