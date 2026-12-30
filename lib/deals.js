// ── Free deals (catalog expansion, 2026-12-04) ────────────────────────
// Time-limited official giveaways, verified live at build time against
// the stores' own endpoints and pages. This list is hand-maintained:
// every entry carries the store, the normal price seen on the official
// source, and the offer's end moment. Expired entries are removed at
// the next update — never left to rot. Verification notes:
//  - Another Crab's Treasure: Epic's free-games page checked live
//    2026-12-30 ~21:26 PKT — shown FREE NOW; product page "-100%",
//    "Free", "Sale ends 12/31/2026 at 9:00 PM GMT+5", i.e.
//    2026-12-31T16:00:00Z (Thu 31 Dec, 9:00 pm PKT), the fifteenth
//    Holiday Sale mystery game. Normal price $29.99 (Epic US listing,
//    cross-checked 2026-12-30; the live product page showed the
//    regional was-price ¥3,300).
//  - Anna's Quest: GOG homepage giveaway banner checked live
//    2026-12-30 ~21:27 PKT ("Giveaway: Claim Anna's Quest", Add to
//    library) with 69:33:46 left, i.e. ending 2027-01-02T14:00:00Z
//    (Sat 2 Jan, 7:00 pm PKT); normal price $19.99 (GOG listing,
//    cross-checked 2026-12-30; the banner itself shows no price).
//    Claiming agrees to GOG marketing communications, per the banner.
//  - The Survivalists: expired 2026-12-30T16:00:00Z (9:00 pm PKT)
//    and REMOVED 2026-12-30 — Epic's free-games page the same evening
//    showed Another Crab's Treasure in its place.
//  - Epic's next slot is another locked mystery game unlocking
//    2026-12-31T16:00:00Z (Thu 31 Dec, 9:00 pm PKT) — not live yet,
//    so it is mentioned only in the "Coming next" prose on /deals,
//    never as a card.
// Steam was checked on 2026-12-04 and had no 100%-off free-to-keep game
// promotion live (only free DLC for free-to-play titles), so no Steam
// entry appears until one can be verified.
export const DEALS = [
  {
    title: "Another Crab's Treasure",
    store: "Epic Games Store",
    storeUrl: "https://store.epicgames.com/p/another-crabs-treasure-643c46",
    normalPrice: "$29.99",
    endsAtISO: "2026-12-31T16:00:00Z",
    endsLabel: "Free until Thursday 31 December 2026, 9:00 pm Pakistan time",
    blurb:
      "Aggro Crab's underwater soulslike adventure: Kril the hermit crab fights through a crumbling, polluted ocean with a fork for a weapon and discarded junk for armour, hunting for the treasure that will buy back his repossessed shell. The fifteenth mystery game of Epic's Holiday Sale 2026, free for just 24 hours. Claim it during its free day and it stays in your Epic library forever.",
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

export const dealsCheckedLabel = "Offers verified live on 30 December 2026";
