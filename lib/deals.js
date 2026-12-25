// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - DEATHLOOP: Epic's free-games page checked live 2026-12-25
//    ~21:27 PKT — the only FREE NOW game; Epic Browse listing shows
//    "-100% €59.99 Free" and "Sale ends 12/26/2026 at 9:00 PM GMT+5",
//    i.e. the 24-hour window 2026-12-25T16:00:00Z →
//    2026-12-26T16:00:00Z (Sat 26 Dec, 9:00 pm PKT), the tenth
//    Holiday Sale mystery game.
//  - Memoria: GOG homepage giveaway banner checked live 2026-12-25
//    ~21:27 PKT ("Giveaway: Claim Memoria", Add to library) with a
//    countdown of 69:33:58 left, i.e. ending 2026-12-28T14:00:00Z
//    (Mon 28 Dec, 7:00 pm PKT); GOG's catalog tile shows the normal
//    price as $19.99. The product page states "Now on giveaway".
//  - Sea of Stars: Sunset Edition: expired 2026-12-25T16:00:00Z
//    (9:00 pm PKT) and REMOVED 2026-12-25 — Epic's free-games page
//    the same evening showed DEATHLOOP in its place.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-26T16:00:00Z (Sat 26 Dec, 9:00 pm PKT, from the
//    countdown on Epic's page) — not live yet, so it is mentioned
//    only in the "Coming next" prose on /deals, never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "DEATHLOOP",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/deathloop",
    normalPrice: "€59.99",
    endsAtISO: "2026-12-26T16:00:00Z",
    endsLabel: "Free until Saturday 26 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Arkane Lyon's first-person shooter about Colt, an assassin trapped in a time loop on the island of Blackreef, who must take out eight targets before the day resets or stay trapped forever. The tenth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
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

export const dealsCheckedLabel = "Offers verified live on 25 December 2026";
