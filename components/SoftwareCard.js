import Link from "next/link";
import AppTile from "./AppTile";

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

export function downloadLabel(entry) {
  return isPaidLicense(entry.license) ? "Get from official site" : "Download";
}

export function DownloadArrow() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SoftwareCard({ entry }) {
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
        <LicenseBadge license={entry.license} />
        <a
          className="dl-btn"
          href={downloadHref(entry)}
          target="_blank"
          rel="noopener"
          aria-label={
            isPaidLicense(entry.license)
              ? `Get ${entry.name} from the official site`
              : `Download ${entry.name} from the developer`
          }
        >
          <DownloadArrow /> {downloadLabel(entry)}
        </a>
      </div>
    </article>
  );
}
