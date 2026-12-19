// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - 1000xRESIST: Epic's free-games page + product page +
//    freeGamesPromotions endpoint checked live 2026-12-19
//    ~21:29-21:31 PKT — FREE NOW, "-100%", "Sale ends 12/20/2026
//    at 9:00 PM GMT+5" / 4:00 PM UTC, i.e. the 24-hour window
//    2026-12-19T16:00:00Z → 2026-12-20T16:00:00Z (Sun 20 Dec,
//    9:00 pm PKT). The product page's regional was-price read
//    €17.99; the normal US price on the card ($19.99) is the
//    standard price Epic lists in the US, corroborated the same
//    evening by multiple reports of the live offer.
//  - Circle Empires: GOG homepage giveaway banner checked live
//    2026-12-19 ~21:31 PKT — still live with a ~45.5-hour
//    countdown, i.e. ending Mon 21 Dec 2026 ~19:00 PKT
//    (2026-12-21T14:00:00Z, GOG's 72-hour Winter Sale giveaway;
//    GOG prints a countdown, not a calendar time). No base-game
//    was-price was visible on GOG during the giveaway; the normal
//    price on the card ($8.99) is the standard price corroborated
//    by multiple reports of the live offer.
//  - PlateUp!: expired 2026-12-19T16:00:00Z (9:00 pm PKT) and
//    REMOVED 2026-12-19.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-20T16:00:00Z (Sun 20 Dec, 9:00 pm PKT), free for 24
//    hours — not live yet, so it is mentioned only in the "Coming
//    next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "1000xRESIST",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/en-US/p/1000xresist-fd0537",
    normalPrice: "$19.99",
    endsAtISO: "2026-12-20T16:00:00Z",
    endsLabel: "Free until Sunday 20 December 2026, 9:00 pm Pakistan time",
    blurb:
      "A narrative-driven sci-fi adventure a thousand years after humanity's fall, told through the memories of the last surviving human — the fourth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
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

export const dealsCheckedLabel = "Offers verified live on 19 December 2026";
