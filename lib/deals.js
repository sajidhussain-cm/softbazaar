// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - PlateUp!: Epic's freeGamesPromotions endpoint + free-games and
//    product pages checked live 2026-12-18 ~21:30 PKT — FREE NOW,
//    "-100%", "Sale ends 12/19/2026 at 4:00 PM UTC", i.e. the
//    24-hour window 2026-12-18T16:00:00Z → 2026-12-19T16:00:00Z
//    (Sat 19 Dec, 9:00 pm PKT). The product page's regional
//    was-price read €17.99; the normal US price on the card
//    ($19.99) is the standard price Epic lists in the US,
//    corroborated the same evening by multiple reports of the
//    live offer.
//  - Circle Empires: GOG homepage giveaway banner + product page
//    checked live 2026-12-18 ~21:30 PKT — "Now on giveaway" with
//    a "Go to giveaway" button and a ~69.5-hour countdown, i.e.
//    ending Mon 21 Dec 2026 ~19:00 PKT (2026-12-21T14:00:00Z,
//    GOG's 72-hour Winter Sale giveaway; GOG prints a countdown,
//    not a calendar time). No base-game was-price was visible on
//    GOG during the giveaway; the normal price on the card
//    ($8.99) is the standard price corroborated the same evening
//    by multiple reports of the live offer.
//  - My Time at Sandrock: expired 2026-12-18T16:00:00Z (9:00 pm
//    PKT) and REMOVED 2026-12-18.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-19T16:00:00Z (Sat 19 Dec, 9:00 pm PKT), free for 24
//    hours — not live yet, so it is mentioned only in the "Coming
//    next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "PlateUp!",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/en-US/p/plateup-a99631",
    normalPrice: "$19.99",
    endsAtISO: "2026-12-19T16:00:00Z",
    endsLabel: "Free until Saturday 19 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Chaotic co-op cooking with roguelite progression: build and run your own restaurant, serve the rush, and survive 15 days — the third mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
  {
    title: "Circle Empires",
    store: "GOG",
    storeUrl: "https://www.gog.com/en/game/circle_empires",
    normalPrice: "$8.99",
    endsAtISO: "2026-12-21T14:00:00Z",
    endsLabel: "Free until Monday 21 December 2026, 7:00 pm Pakistan time",
    blurb:
      "Fast-paced real-time strategy across interconnected circular worlds: grow a tiny kingdom circle by circle and conquer the rest. GOG's Winter Sale giveaway — claim it from the giveaway banner on GOG's homepage (or the \"Go to giveaway\" button on its store page) and the DRM-free copy is yours to keep.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 18 December 2026";
