import Link from "next/link";
import { socialMeta } from "../../../lib/site";
import { GUIDES } from "../../../lib/guides";

export const metadata = {
  title: "Guides — honest shortlists, drawn from the shelves",
  description:
    "SoftBazaar guides: shortlists of the best free software for a job, every pick a real title on this store, every claim drawn from its own facts.",
  alternates: { canonical: "/guides" },
  ...socialMeta("Guides — honest shortlists, drawn from the shelves | SoftBazaar", "SoftBazaar guides: shortlists of the best free software for a job, every pick a real title on this store, every claim drawn from its own facts.", "/guides"),
};

export default function GuidesIndex() {
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Guides</h1>
        <p>
          Shortlists for a job, not a search engine. Every pick below is a
          title on this store, and every claim comes from that title&apos;s
          own facts — its licence, its developer, its listed features.
        </p>
      </div>
      <div className="guide-grid">
        {GUIDES.map((g) => (
          <Link key={g.slug} className="guide-card" href={`/guides/${g.slug}`}>
            <span className="guide-kicker">{g.kicker}</span>
            <h2>{g.title}</h2>
            <p>{g.description}</p>
            <span className="guide-kicker" style={{ color: "var(--ink-faint)" }}>
              {g.picks.length} picks →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
