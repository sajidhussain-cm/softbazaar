import Link from "next/link";
import AppTile from "./AppTile";

// The Trending chart (owner pick, 2026-12-04 — replaces the T5 ticker
// tape): the trending set as a ranked chart. One compact band under
// the hero — big rank numbers 1–5 over exactly five titles, in a
// single row on desktop that wraps into stacked rows on small
// screens. Nothing slides, nothing is revealed on scroll and nothing
// loads in later: the whole chart is in the first paint, so it never
// extends the page or moves under the reader. Same data as always —
// getTrending() / getTrendingAndroid() (Featured first, then famous
// fillers) — only the presentation changed.
export default function TrendingChart({ entries, siteName, label }) {
  if (!entries.length) return null;
  return (
    <div className="trend-zone">
      <div className="wrap">
        <div className="trend-label">
          <span className="wall-title">
            <i className="dot" aria-hidden="true" />
            Trending on {siteName}
          </span>
          <span className="wall-note">Updated weekly</span>
        </div>
        <section className="trend-chart" aria-label={label}>
          <ol className="trend-list">
            {entries.map((e, i) => (
              <li key={e.slug} className="trend-item">
                <span className="trend-rank" aria-hidden="true">
                  {i + 1}
                </span>
                <Link className="trend-link" href={`/software/${e.slug}`}>
                  <AppTile entry={e} size="sm" />
                  <span className="trend-name">{e.name}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
