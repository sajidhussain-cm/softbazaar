import Link from "next/link";
import AppTile from "./AppTile";
import DownloadButton, { DownloadArrow } from "./DownloadButton";

export { DownloadArrow };

export function isPaidLicense(license) {
  return typeof license === "string" && license.startsWith("Paid");
}

export function LicenseBadge({ license }) {
  // Paid titles get solid/outline ink badges (see DESIGN.md) — visually
  // a different family from the soft-tinted free badges, so a paid title
  // can never be mistaken for a free one at a glance.
  const cls =
    license === "Open Source"
      ? "badge oss"
      : license === "Free version"
        ? "badge freever"
        : license === "Paid"
          ? "badge paid"
          : license === "Paid · Free Trial"
            ? "badge trial"
            : "badge";
  return <span className={cls}>{license}</span>;
}

// Where a title's action button points, and what it says. Free titles go
// through SoftBazaar's own download gateway (/get/<slug>), which redirects
// to the maker's official file — the download starts here, the file still
// comes from the developer. Paid titles are never dressed up as downloads:
// their button links straight to the maker's official page and says so.
export function downloadHref(entry) {
  return isPaidLicense(entry.license) ? entry.downloadUrl : `/get/${entry.slug}`;
}

// Which tab a title's button opens in — data-driven from the gateway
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

export function downloadLabel(entry) {
  return isPaidLicense(entry.license) ? "Get from official site" : "Download";
}

// The short one-line action for an entry, shared by the card, the
// Featured rail, detail pages, guides and comparisons.
export function entryButtonProps(entry) {
  return {
    href: downloadHref(entry),
    target: downloadTarget(entry),
    rel: downloadRel(entry),
    paid: isPaidLicense(entry.license),
    name: entry.name,
    developer: entry.developer,
    directUrl: entry.downloadUrl,
  };
}

export default function SoftwareCard({ entry, addedLabel = null }) {
  return (
    <article className="card">
      <Link className="card-top" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} />
        <span className="card-text">
          <span className="card-name">{entry.name}</span>
          <span className="card-tag">{entry.tagline}</span>
        </span>
      </Link>
      <div className="card-bottom">
        <div className="card-meta-row">
          <LicenseBadge license={entry.license} />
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
