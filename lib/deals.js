// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - My Time at Sandrock: Epic's free-games page checked live
//    2026-12-17 ~21:27 PKT — the only FREE NOW game, card linking to
//    https://store.epicgames.com/p/my-time-at-sandrock; the product
//    page showed "-100%", now "Free", "Sale ends 12/18/2026 at
//    9:00 PM GMT+5" (Fri 18 Dec, 9:00 pm PKT), i.e. the 24-hour
//    window 2026-12-17T16:00:00Z → 2026-12-18T16:00:00Z. The
//    product page's regional was-price read €34.99; the normal US
//    price shown on the card ($39.99) is the standard-edition price
//    Epic lists in the US, corroborated the same evening by multiple
//    reports of the live offer. (The freeGamesPromotions endpoint
//    itself was not readable in this run, so verification rests on
//    Epic's own free-games + product pages.)
//  - Skull and Bones Deluxe Edition: expired 2026-12-17T16:00:00Z
//    (9:00 pm PKT) and REMOVED 2026-12-17.
//  - GOG homepage re-checked 2026-12-17 ~21:28 PKT: no live homepage
//    giveaway / free-to-keep claim banner (Winter Sale hero + sale
//    promos only), so no GOG card until a new giveaway is verified
//    live.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-18T16:00:00Z (Fri 18 Dec, 9:00 pm PKT), free for 24
//    hours — not live yet, so it is mentioned only in the "Coming
//    next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "My Time at Sandrock",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/my-time-at-sandrock",
    normalPrice: "$39.99",
    endsAtISO: "2026-12-18T16:00:00Z",
    endsLabel: "Free until Friday 18 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Pathea's cosy life-sim RPG in a desert town rebuilding after the old world — the second mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 17 December 2026";
