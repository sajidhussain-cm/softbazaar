// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - UNBEATABLE: Epic's free-games page checked live 2026-12-26
//    ~21:30 PKT — the only FREE NOW game; product page shows
//    "Free, was $27.99, -100%" and "Sale ends 12/27/2026 at
//    9:00 PM GMT+5", i.e. 2026-12-26T16:00:00Z →
//    2026-12-27T16:00:00Z (Sun 27 Dec, 9:00 pm PKT), the eleventh
//    Holiday Sale mystery game.
//  - Memoria: GOG homepage giveaway banner checked live again
//    2026-12-26 ~21:30 PKT ("Giveaway: Claim Memoria", Add to
//    library) with 45:30:16 left, i.e. ending 2026-12-28T14:00:00Z
//    (Mon 28 Dec, 7:00 pm PKT); normal price $19.99 as verified
//    2026-12-25 on GOG's catalog tile.
//  - DEATHLOOP: expired 2026-12-26T16:00:00Z (9:00 pm PKT) and
//    REMOVED 2026-12-26 — Epic's free-games page the same evening
//    showed UNBEATABLE in its place.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-27T16:00:00Z (Sun 27 Dec, 9:00 pm PKT, "Free Dec 27 -
//    Dec 28" on Epic's page) — not live yet, so it is mentioned
//    only in the "Coming next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "UNBEATABLE",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/unbeatable-e0ea49",
    normalPrice: "$27.99",
    endsAtISO: "2026-12-27T16:00:00Z",
    endsLabel: "Free until Sunday 27 December 2026, 9:00 pm Pakistan time",
    blurb:
      "D-CELL GAMES' anime-styled rhythm adventure, where music is illegal and you do crimes: follow Beat and her band on the run in a story of big emotions and arcade-flawless rhythm gameplay, with a full arcade mode of its own. The eleventh mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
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

export const dealsCheckedLabel = "Offers verified live on 26 December 2026";
