import Link from "next/link";
import { socialMeta } from "../../../lib/site";
import { DEALS, dealsCheckedLabel } from "../../../lib/deals";

export const metadata = {
  title: "Free deals — paid games free to keep, right now",
  description:
    "The paid games that are free to keep right now on the official stores — Epic's weekly giveaway and GOG's giveaway, each with its normal price and the exact moment the offer ends. Verified live; expired deals are removed.",
  alternates: { canonical: "/deals" },
  ...socialMeta("Free deals — paid games free to keep, right now | SoftBazaar", "The paid games that are free to keep right now on the official stores — Epic's weekly giveaway and GOG's giveaway, each with its normal price and the exact moment the offer ends. Verified live; expired deals are removed.", "/deals"),
};

// ── Free deals (catalog expansion, 2026-12-04) ───────────────────────
// The one legal magnet this store can honestly offer: real, dated,
// official giveaways. Every entry was verified live against the
// store's own endpoint or page on the day shown, links straight to
// the official store, and carries its end date in plain words. The
// list lives in lib/deals.js and is updated by hand — when an offer
// ends, its card comes down.
export default function DealsPage() {
  return (
    <div className="wrap">
      <p className="crumb" style={{ paddingTop: 22 }}>
        <Link href="/">Home</Link> › Free deals
      </p>
      <div className="page-head">
        <h1>Free deals — paid games, free to keep, right now</h1>
        <p>
          These are real offers on the official stores, checked by hand:
          games that normally cost money, free to claim before the clock
          runs out — and yours to keep afterwards. {dealsCheckedLabel}.
          Deals change frequently and are checked and updated regularly;
          expired deals are removed from this page.
        </p>
      </div>

      <div className="guide-grid deals-grid">
        {DEALS.map((d) => (
          <a
            key={d.title}
            className="guide-card deal-card"
            href={d.storeUrl}
            target="_blank"
            rel="noopener"
          >
            <span className="guide-kicker">{d.store} — free to keep</span>
            <h2>{d.title}</h2>
            <p>{d.blurb}</p>
            <p className="deal-price">
              <s>{d.normalPrice}</s> <strong>Free now</strong>
            </p>
            <p className="deal-ends">{d.endsLabel}</p>
            <span className="guide-kicker" style={{ color: "var(--ink-faint)" }}>
              Claim it on the official store ↗
            </span>
          </a>
        ))}
      </div>

      <div className="prose" style={{ maxWidth: 760, marginTop: 30 }}>
        <h2>Coming next</h2>
        <p>
          Epic&apos;s free game changes every Thursday. The slot after
          this week&apos;s is billed as a mystery game for the Holiday
          Sale, unlocking on Thursday 10 December — worth a look on the
          day. The standing free shelves never close:{" "}
          <Link href="/free-games">the free-games hubs page</Link>{" "}
          explains how Epic, Steam and GOG give games away all year.
        </p>
        <h2>How claiming works</h2>
        <p>
          Each deal is claimed on the store itself, with a free store
          account: add the game to your library at a price of zero
          before the end date shown, and it is yours permanently — no
          subscription, no card, no catch beyond the deadline. SoftBazaar
          never hosts the games and never takes a cut of a free claim;
          this page exists so you hear about the offer while it is
          still open.
        </p>
        <h2>The honest fine print</h2>
        <p>
          End times are the stores&apos; own published times, converted
          to Pakistan time. Stores can end or change an offer without
          notice, so the store page is the final word — if the price
          there is not zero, the deal is over, whatever any list says.
          And the rule for the whole store applies here too: a paid game
          offered as a free download anywhere except its official store
          is not a deal, it is piracy.
        </p>
      </div>
    </div>
  );
}
