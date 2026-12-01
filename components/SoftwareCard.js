import Link from "next/link";
import AppTile from "./AppTile";

// License pill — one outline style for every license (dir-08 badge).
export function LicenseBadge({ license }) {
  return <span className="badge">{license}</span>;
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

// Shelf card (dir-08 grammar): icon bed on top, name, tagline, then the
// license pill and the Download action along the foot.
export default function SoftwareCard({ entry }) {
  return (
    <article className="card">
      <Link className="card-ic" href={`/software/${entry.slug}`} aria-label={entry.name}>
        <AppTile entry={entry} />
      </Link>
      <div className="card-text">
        <Link className="card-name" href={`/software/${entry.slug}`}>
          {entry.name}
        </Link>
        <span className="card-tag">{entry.tagline}</span>
      </div>
      <div className="card-bottom">
        <LicenseBadge license={entry.license} />
        <a
          className="dl-btn sm"
          href={entry.downloadUrl}
          target="_blank"
          rel="noopener"
          aria-label={`Download ${entry.name} from the developer`}
        >
          <DownloadArrow /> Download
        </a>
      </div>
    </article>
  );
}
