// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Dungeon Clawler: Epic's free-games page + product page checked
//    live 2026-12-22 ~21:30 PKT — the only FREE NOW PC game,
//    "-100%", "Sale ends 12/23/2026 at 9:00 PM GMT+5", i.e. the
//    24-hour window 2026-12-22T16:00:00Z → 2026-12-23T16:00:00Z
//    (Wed 23 Dec, 9:00 pm PKT), the seventh Holiday Sale mystery
//    game. The product page's regional was-price read NOK149.00; the
//    normal US price on the card ($14.99) is the standard price
//    corroborated the same evening by multiple reports of the
//    live offer and the Steam list price.
//  - Demonic Mahjong: expired 2026-12-22T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-22 — Epic's free-games page the same
//    evening showed Dungeon Clawler in its place.
//  - Circle Empires: GOG's 72-hour Winter Sale giveaway ended
//    2026-12-21T14:00:00Z (7:00 pm PKT) and was REMOVED
//    2026-12-21. GOG's homepage checked live again 2026-12-22
//    ~21:30 PKT showed no giveaway banner and no replacement
//    giveaway, only the Winter Sale; Circle Empires is back at
//    a paid price there.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-23T16:00:00Z (Wed 23 Dec, 9:00 pm PKT) — not live
//    yet, so it is mentioned only in the "Coming next" prose on
//    /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Dungeon Clawler",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/dungeon-clawler-e9f16f",
    normalPrice: "$14.99",
    endsAtISO: "2026-12-23T16:00:00Z",
    endsLabel: "Free until Wednesday 23 December 2026, 9:00 pm Pakistan time",
    blurb:
      "A roguelike deckbuilder run through a claw machine: build your deck, grab weapons and items from the claw and defeat the enemies waiting in the dungeon, the seventh mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 22 December 2026";
