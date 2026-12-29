// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - The Survivalists: Epic's free-games page checked live 2026-12-29
//    ~21:27 PKT — shown FREE NOW ("Free Now - Dec 30 at 05:00 PM" on
//    the tile); product page "Free, was €24.99, -100%. Sale ends
//    12/30/2026 at 4:00 PM UTC", i.e. 2026-12-30T16:00:00Z (Wed 30
//    Dec, 9:00 pm PKT), the fourteenth Holiday Sale mystery game.
//    Normal price $24.99 (Epic US listing, cross-checked 2026-12-29;
//    the live product page showed the regional was-price €24.99).
//  - Alien: Isolation: expired 2026-12-29T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-29 — Epic's free-games page the same evening
//    showed The Survivalists in its place.
//  - Monument Valley 3: expired 2026-12-28T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-28 — Epic's free-games page the same evening
//    showed Alien: Isolation in its place.
//  - Memoria: GOG giveaway expired 2026-12-28T14:00:00Z (7:00 pm PKT)
//    and REMOVED 2026-12-28 — GOG's homepage rechecked live
//    2026-12-29 ~21:27 PKT still had no giveaway banner or
//    replacement offer, only paid Winter Sale deals, so no GOG card.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-30T16:00:00Z (Wed 30 Dec, 9:00 pm PKT) — not live yet,
//    so it is mentioned only in the "Coming next" prose on /deals,
//    never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "The Survivalists",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/the-survivalists-a43bfc",
    normalPrice: "$24.99",
    endsAtISO: "2026-12-30T16:00:00Z",
    endsLabel: "Free until Wednesday 30 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Team17's co-op survival sandbox, set in The Escapists universe: you wash up on a tropical island, gather, craft and build a camp, explore ancient temples, and train monkeys to help you survive, alone or online with up to three friends. The fourteenth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 29 December 2026";
