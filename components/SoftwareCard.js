import Link from "next/link";
import AppTile from "./AppTile";
import DownloadButton, { DownloadArrow } from "./DownloadButton";
import { WishlistButton } from "./Wishlist";
import { isAndroidGame, isPcGame } from "../lib/game-categories";

export { DownloadArrow };

export function isPaidLicense(license) {
  return typeof license === "string" && license.startsWith("Paid");
}

export function LicenseBadge({ license }) {
  // Paid titles get solid/outline ink badges (see DESIGN.md) — visually
  // a different family from the soft-tinted free badges, so a paid title
  // can never be mistaken for a free one at a glance. The one tweak on
  // the original family (owner correction, 2026-12-04): the label whose
  // text is exactly "Free" prints its TEXT in green — colour only, no
  // fill, no shape change; every other label is untouched.
  const cls =
    license === "Open Source"
      ? "badge oss"
      : license === "Free version"
        ? "badge freever"
        : license === "Paid"
          ? "badge paid"
          : license === "Paid · Free Trial"
            ? "badge trial"
            : license === "Free"
              ? "badge freetext"
              : "badge";
  return <span className={cls}>{license}</span>;
}

// The NEW pill: titles in the newly-added set (lib/software.js flags
// them `isNew` — the same set the homepage's Newly Added shelf shows)
// carry this small tangerine pill with a slow shine sweep, styled
// after the owner's approved preview (2026-12-04).
export function NewBadge() {
  return <span className="badge-new">NEW</span>;
}

// Where a title's CARD button points, and what it says (owner wording
// pass, 2026-12-04). Free titles: the button says only "Download" and
// goes through SoftBazaar's own gateway (/get/<slug>), which redirects
// to the maker's file — the download starts here, the file still comes
// from the developer. Paid titles are never dressed up as downloads and
// never link straight out from a card: their button says only "Get"
// and leads to the title's own detail page on this site, where the full
// details, the researched price and the way out live.
export function downloadHref(entry) {
  return isPaidLicense(entry.license) ? `/software/${entry.slug}` : `/get/${entry.slug}`;
}

// Which tab a gateway button opens in — data-driven from the gateway
// audit's final classification, persisted on the entry as `directFile`.
// A free title whose maker serves a genuine file: the /get/ gateway
// answers with the file itself, so the button stays in the SAME tab —
// the browser downloads in the background and the visitor never leaves
// the page (a target="_blank" here would strand them on a blank tab
// showing the maker's domain while the file downloads — the exact
// "sent to another website" feeling the store exists to avoid).
// A free title whose maker only offers a download PAGE keeps the new
// tab (same-tab would navigate away from the store entirely), and paid
// titles always open the maker's page in a new tab.
export function downloadTarget(entry) {
  if (!isPaidLicense(entry.license) && entry.directFile) return undefined;
  return "_blank";
}

export function downloadRel(entry) {
  return downloadTarget(entry) ? "noopener" : undefined;
}

// Card buttons carry ONE word (owner decision, 2026-12-04): "Download"
// for free titles, "Get" for paid ones. No "from the official website"
// phrasing on buttons — the site states its official-source promise
// once, in the promise band, not on every control.
export function downloadLabel(entry) {
  return isPaidLicense(entry.license) ? "Get" : "Download";
}

// The detail page's main action: free titles keep the same single word
// ("Download", through the gateway); paid titles get the one full
// action the owner asked for — "Get from the official website" — which
// also leaves through the gateway, so an affiliate link can take over
// there one day without any page changing.
export function detailLabel(entry) {
  return isPaidLicense(entry.license) ? "Get from the official website" : "Download";
}

// The platform badge on a card. PC titles need no label — the whole
// store was PC-first — but a title that does NOT run on Windows must
// say where it lives (Android, Chrome, the web) at a glance, so nobody
// mistakes a phone app for a PC download.
// Games carry a type badge so a game never reads as software in mixed
// lists (search results, the /all browser): "PC GAME" / "ANDROID GAME".
export function TypeBadge({ entry }) {
  if (isPcGame(entry)) return <span className="badge game">PC Game</span>;
  if (isAndroidGame(entry)) return <span className="badge game">Android Game</span>;
  return null;
}

export function PlatformBadge({ entry }) {
  const platforms = entry.platforms || [];
  if (!platforms.length || platforms.includes("Windows")) return null;
  return <span className="badge plat">{platforms.join(" · ")}</span>;
}

// The short one-line action for an entry, shared by the card, the
// Featured rail, guides and comparisons (surface "card"), and by the
// detail page's download card (surface "detail"). A paid card button
// is an internal link to the detail page, so it carries no new-tab
// target and no click note; every gateway button keeps both.
export function entryButtonProps(entry, surface = "card") {
  const paid = isPaidLicense(entry.license);
  if (surface === "detail") {
    return {
      href: `/get/${entry.slug}`,
      target: downloadTarget(entry),
      rel: downloadRel(entry),
      paid,
      label: detailLabel(entry),
      name: entry.name,
      developer: entry.developer,
      directUrl: entry.downloadUrl,
    };
  }
  return {
    href: downloadHref(entry),
    target: paid ? undefined : downloadTarget(entry),
    rel: paid ? undefined : downloadRel(entry),
    paid,
    label: downloadLabel(entry),
    name: entry.name,
    developer: entry.developer,
    directUrl: paid ? null : entry.downloadUrl,
  };
}

// Rich card facts (owner-approved, 2026-12-17): real public store
// figures where they exist (Google Play rating/downloads, checked
// 2026-12-17 and stored on the catalog entry), otherwise approved
// visitor-review rating and genuine /get gateway download clicks,
// size from the catalog — each shown ONLY when real data exists for
// that title, never estimated. Shared by card and detail hero.
// Balance rule (owner, 2026-12-17): raw download-count numbers do
// NOT render on cards or the detail hero at all. Huge real totals
// ("183.6M+ downloads") look fake on a new site, and tiny SoftBazaar
// gateway counts ("1 download") make titles look unpopular. Instead
// cards show a popularity label tier computed from the same real
// figures (external totals / Play downloads / gateway clicks):
//   Very Popular  >= 100M real downloads/users
//   Popular       >= 10M
//   Rising        >= 100K external, or >= 1,000 gateway downloads
// Below that, no popularity element (rating/size still show).
// Exact attributed figures remain only in the detail page's specs
// section (e.g. "Google Play downloads: 1B+ — checked Dec 2026").
// Internal/admin counts and Most Popular sort keep real numbers.
export const GATEWAY_DOWNLOADS_DISPLAY_MIN = 1000;

function parseCount(value) {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  const m = String(value).replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return 0;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || "").toUpperCase()] || 1;
  return parseFloat(m[1]) * mult;
}

export function popularityTier(entry) {
  const pub = entry.publicStats || null;
  const external = Math.max(
    pub?.downloadsCount || 0,
    parseCount(pub?.downloads),
    parseCount(pub?.popularity),
    parseCount(entry.storeDownloads)
  );
  if (external >= 100_000_000) return "Very Popular";
  if (external >= 10_000_000) return "Popular";
  if (external >= 100_000) return "Rising";
  if ((entry.downloads || 0) >= GATEWAY_DOWNLOADS_DISPLAY_MIN) return "Rising";
  return null;
}

export function formatDownloads(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function EntryStats({ entry, className = "card-stats" }) {
  const bits = [];
  const pub = entry.publicStats || null;
  if (pub?.rating)
    bits.push(
      <span key="rating" className="stat-rating" title={`Rating on ${pub.source}`}>
        <span aria-hidden="true">★</span> {Number(pub.rating).toFixed(1)}
        {pub.reviews ? <span className="stat-dim"> ({pub.reviews})</span> : null}
      </span>
    );
  else if (pub?.ratingPct)
    bits.push(
      <span key="rating" className="stat-rating" title={`Positive reviews on ${pub.source}`}>
        <span aria-hidden="true">★</span> {pub.ratingPct}% positive
        {pub.reviews ? <span className="stat-dim"> ({pub.reviews})</span> : null}
      </span>
    );
  else if (entry.storeRating)
    bits.push(
      <span key="rating" className="stat-rating" title="Rating on Google Play">
        <span aria-hidden="true">★</span> {Number(entry.storeRating).toFixed(1)}
        {entry.storeReviews ? (
          <span className="stat-dim"> ({entry.storeReviews})</span>
        ) : null}
      </span>
    );
  else if (entry.ratingCount > 0)
    bits.push(
      <span key="rating" className="stat-rating" title="SoftBazaar visitor rating">
        <span aria-hidden="true">★</span> {entry.rating.toFixed(1)}
        <span className="stat-dim"> ({entry.ratingCount})</span>
      </span>
    );
  const tier = popularityTier(entry);
  if (tier)
    bits.push(
      <span key="popularity" className="stat-popularity" title="Popularity based on real public download figures">
        {tier}
      </span>
    );
  if (entry.fileSize) bits.push(<span key="size">{entry.fileSize}</span>);
  if (!bits.length) return null;
  return (
    <span className={className}>
      {bits.map((b, i) => (
        <span key={i} className="stat-bit">
          {i > 0 ? <span className="stat-dot" aria-hidden="true">·</span> : null}
          {b}
        </span>
      ))}
    </span>
  );
}

export default function SoftwareCard({ entry, addedLabel = null }) {
  const sub = [entry.categoryLabel, entry.developer].filter(Boolean).join(" · ");
  return (
    <article className="card">
      <WishlistButton slug={entry.slug} name={entry.name} />
      <Link className="card-top" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} />
        <span className="card-text">
          <span className="card-name">{entry.name}</span>
          {sub ? <span className="card-sub">{sub}</span> : null}
          <span className="card-tag">{entry.tagline}</span>
        </span>
      </Link>
      <div className="card-bottom">
        <EntryStats entry={entry} />
        <div className="card-meta-row">
          <LicenseBadge license={entry.license} />
          {entry.isNew ? <NewBadge /> : null}
          <TypeBadge entry={entry} />
          <PlatformBadge entry={entry} />
          {entry.price ? (
            <span className="card-price">{entry.price}</span>
          ) : null}
          {addedLabel ? (
            <span className="card-added">{addedLabel}</span>
          ) : null}
        </div>
        <DownloadButton {...entryButtonProps(entry)} />
      </div>
    </article>
  );
}
