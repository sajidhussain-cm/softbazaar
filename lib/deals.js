// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Fortune Seller: Epic's free-games page + product page checked
//    live 2026-12-23 ~21:26 PKT — the only FREE NOW game, "-100%",
//    was $6.99, "Sale ends 12/24/2026 at 4:00 PM UTC", i.e. the
//    24-hour window 2026-12-23T16:00:00Z → 2026-12-24T16:00:00Z
//    (Thu 24 Dec, 9:00 pm PKT), the eighth Holiday Sale mystery game.
//  - Dungeon Clawler: expired 2026-12-23T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-23 — Epic's free-games page the same
//    evening showed Fortune Seller in its place.
//  - GOG's homepage checked live again 2026-12-23 ~21:26 PKT
//    showed no giveaway banner and no replacement giveaway, only
//    the Winter Sale (Circle Empires giveaway ended 2026-12-21).
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-24T16:00:00Z (Thu 24 Dec, 9:00 pm PKT) — not live
//    yet, so it is mentioned only in the "Coming next" prose on
//    /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Fortune Seller",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/fortune-seller-218103",
    normalPrice: "$6.99",
    endsAtISO: "2026-12-24T16:00:00Z",
    endsLabel: "Free until Thursday 24 December 2026, 9:00 pm Pakistan time",
    blurb:
      "A gothic roguelike shopkeeping game: sell antiques, read the tarot and manage your inventory to survive crushing rent increases. The eighth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 23 December 2026";
