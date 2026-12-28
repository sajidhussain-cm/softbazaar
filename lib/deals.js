// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Alien: Isolation: Epic's free-games page checked live 2026-12-28
//    ~21:30 PKT — shown FREE NOW ("Free Now - Dec 29 at 05:00 PM" on
//    the tile); product page "Free, was NOK399.00, -100%. Sale ends
//    12/29/2026 at 4:00 PM UTC", i.e. 2026-12-29T16:00:00Z (Tue 29
//    Dec, 9:00 pm PKT), the thirteenth Holiday Sale mystery game.
//    Normal price $39.99 (Epic US listing, cross-checked 2026-12-28;
//    the live product page showed the regional was-price NOK399.00).
//  - Monument Valley 3: expired 2026-12-28T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-28 — Epic's free-games page the same evening
//    showed Alien: Isolation in its place.
//  - Memoria: GOG giveaway expired 2026-12-28T14:00:00Z (7:00 pm PKT)
//    and REMOVED 2026-12-28 — GOG's homepage checked live the same
//    evening (~21:30 PKT) had no giveaway banner or replacement
//    offer, only paid Winter Sale deals, so no GOG card appears.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-29T16:00:00Z (Tue 29 Dec, 9:00 pm PKT) — not live yet,
//    so it is mentioned only in the "Coming next" prose on /deals,
//    never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Alien: Isolation",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/alien-isolation",
    normalPrice: "$39.99",
    endsAtISO: "2026-12-29T16:00:00Z",
    endsLabel: "Free until Tuesday 29 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Creative Assembly's survival horror classic, set fifteen years after the film Alien: as Amanda Ripley, you board the Sevastopol space station searching for answers about your mother's disappearance, and something is hunting you through its corridors. The thirteenth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 28 December 2026";
