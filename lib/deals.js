// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - PAYDAY 3: Epic's free-games page checked live 2026-12-31
//    ~21:10 PKT, just after the 16:00 UTC reveal — listed FREE NOW as
//    the sixteenth and final Holiday Sale mystery game; product page
//    "-100%", "Free", "Sale ends 1/7/2027 at 9:00 PM GMT+5", i.e.
//    2027-01-07T16:00:00Z (Thu 7 Jan, 9:00 pm PKT), a full week
//    instead of the daily 24 hours. Normal price $29.99 (Epic US
//    listing, cross-checked 2026-12-31; the live product page showed
//    the regional was-price €28.49).
//  - Anna's Quest: GOG homepage giveaway banner checked live
//    2026-12-30 ~21:27 PKT ("Giveaway: Claim Anna's Quest", Add to
//    library) with 69:33:46 left, i.e. ending 2027-01-02T14:00:00Z
//    (Sat 2 Jan, 7:00 pm PKT); normal price $19.99 (GOG listing,
//    cross-checked 2026-12-30; the banner itself shows no price).
//    Claiming agrees to GOG marketing communications, per the banner.
//  - Another Crab's Treasure: expired 2026-12-31T16:00:00Z (9:00 pm
//    PKT) and REMOVED 2026-12-31 — Epic's free-games page the same
//    evening showed PAYDAY 3 in its place.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "PAYDAY 3",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/payday-3",
    normalPrice: "$29.99",
    endsAtISO: "2027-01-07T16:00:00Z",
    endsLabel: "Free until Thursday 7 January 2027, 9:00 pm Pakistan time",
    blurb:
      "Starbreeze's co-op heist shooter: one to four players plan and pull off robberies across New York, going in silent and unseen or loud with guns blazing when the plan falls apart. The sixteenth and final mystery game of Epic's Holiday Sale 2026, and this one stays free for a full week instead of a single day. Claim it during its free week and it stays in your Epic library forever.",
    catalogSlug: null,
  },
  {
    title: "Anna's Quest",
    store: "GOG",
    storeUrl: "https://www.gog.com/en/game/annas_quest",
    normalPrice: "$19.99",
    endsAtISO: "2027-01-02T14:00:00Z",
    endsLabel: "Free until Saturday 2 January 2027, 7:00 pm Pakistan time",
    blurb:
      "A hand-drawn point-and-click adventure from Daedalic Entertainment: Anna, a girl with telekinetic powers, escapes the tower where a witch held her and crosses a dark, self-aware fairy-tale world to cure her sick grandfather. Claim it from the giveaway banner on GOG's homepage (claiming agrees to GOG marketing emails); DRM-free, and yours to keep once claimed.",
    catalogSlug: null,
  },
];

export const dealsCheckedLabel = "Offers verified live on 31 December 2026";
