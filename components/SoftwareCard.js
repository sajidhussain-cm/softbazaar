import Link from "next/link";
import AppTile from "./AppTile";

export function LicenseBadge({ license }) {
  const cls = license === "Open Source" ? "badge oss" : license === "Free version" ? "badge freever" : "badge";
  return <span className={cls}>{license}</span>;
}

export default function SoftwareCard({ entry }) {
  return (
    <article className="card">
      <Link className="card-top" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} />
        <span>
          <span className="card-name">{entry.name}</span>
          <span className="card-tag" style={{ display: "block" }}>{entry.tagline}</span>
        </span>
      </Link>
      <div className="card-bottom">
        <LicenseBadge license={entry.license} />
        <a
          className="dl-btn"
          href={entry.downloadUrl}
          target="_blank"
          rel="noopener"
          aria-label={`Download ${entry.name} from the developer`}
        >
          Download
        </a>
      </div>
    </article>
  );
}
