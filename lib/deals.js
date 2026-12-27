// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Monument Valley 3: Epic's free-games page checked live 2026-12-27
//    ~21:30 PKT — shown FREE NOW; product page "Sale ends 12/28/2026
//    at 9:00 PM GMT+5", i.e. 2026-12-28T16:00:00Z (Mon 28 Dec,
//    9:00 pm PKT), the twelfth Holiday Sale mystery game. Normal
//    price $14.99 (Epic US listing, cross-checked 2026-12-27; the
//    live product page showed the regional was-price).
//  - Memoria: GOG homepage giveaway banner checked live again
//    2026-12-27 ~21:30 PKT ("Giveaway: Claim Memoria", Add to
//    library) with 21:31:11 left, i.e. ending 2026-12-28T14:00:00Z
//    (Mon 28 Dec, 7:00 pm PKT); normal price $19.99 as verified
//    2026-12-25 on GOG's catalog tile.
//  - UNBEATABLE: expired 2026-12-27T16:00:00Z (9:00 pm PKT) and
//    REMOVED 2026-12-27 — Epic's free-games page the same evening
//    showed Monument Valley 3 in its place.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-28T16:00:00Z (Mon 28 Dec, 9:00 pm PKT) — not live yet,
//    so it is mentioned only in the "Coming next" prose on /deals,
//    never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Monument Valley 3",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/monument-valley-3-e8f642",
    normalPrice: "$14.99",
    endsAtISO: "2026-12-28T16:00:00Z",
    endsLabel: "Free until Monday 28 December 2026, 9:00 pm Pakistan time",
    blurb:
      "ustwo games' impossible-architecture puzzle adventure: guide Noor, a young apprentice, through mind-bending spaces where you twist gravity, shift perspective and reshape ancient structures, sailing across shifting seas between them. The twelfth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
    catalogSlug: null,
  },
  {
    title: "Memoria",
    store: "GOG",
    storeUrl: "https://www.gog.com/en/game/memoria",
    normalPrice: "$19.99",
    endsAtISO: "2026-12-28T14:00:00Z",
    endsLabel: "Free until Monday 28 December 2026, 7:00 pm Pakistan time",
    blurb:
      "A fantasy point-and-click adventure from Daedalic Entertainment, set in the world of The Dark Eye: two stories across different centuries, following the southern princess Sadja, who wants to become a war hero, and the bird catcher Geron, who wants to lift a curse from his girlfriend. DRM-free on GOG, and yours to keep once claimed.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 27 December 2026";
