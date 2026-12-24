// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Sea of Stars: Sunset Edition: Epic's free-games page + product
//    page checked live 2026-12-24 ~21:30 PKT — the only FREE NOW
//    game, "-100%", was €31.39, product page "Sale ends 12/25/2026
//    at 9:00 PM GMT+5", i.e. the 24-hour window
//    2026-12-24T16:00:00Z → 2026-12-25T16:00:00Z (Fri 25 Dec,
//    9:00 pm PKT), the ninth Holiday Sale mystery game.
//  - Fortune Seller: expired 2026-12-24T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-24 — Epic's free-games page the same
//    evening showed Sea of Stars: Sunset Edition in its place.
//  - GOG's homepage checked live again 2026-12-24 ~21:30 PKT
//    showed no giveaway banner and no replacement giveaway, only
//    the Winter Sale (Circle Empires giveaway ended 2026-12-21).
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-25T16:00:00Z (Fri 25 Dec, 9:00 pm PKT, from the
//    countdown on Epic's page) — not live yet, so it is mentioned
//    only in the "Coming next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Sea of Stars: Sunset Edition",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/sea-of-stars-sunset-edition-c9cf97",
    normalPrice: "€31.39",
    endsAtISO: "2026-12-25T16:00:00Z",
    endsLabel: "Free until Friday 25 December 2026, 9:00 pm Pakistan time",
    blurb:
      "A turn-based RPG about two Children of the Solstice who combine the powers of sun and moon as Eclipse Magic against the creations of the evil alchemist The Fleshmancer, with the Throes of the Watchmaker DLC included. The ninth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 24 December 2026";
