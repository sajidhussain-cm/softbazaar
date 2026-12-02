import Link from "next/link";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import { LicenseBadge, DownloadArrow, downloadHref, downloadLabel, downloadTarget, downloadRel } from "../../../../components/SoftwareCard";
import { guideBySlug } from "../../../../lib/guides";
import { getActiveSoftware } from "../../../../lib/software";

export async function generateMetadata({ params }) {
  const guide = guideBySlug(params.slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuidePage({ params }) {
  const guide = guideBySlug(params.slug);
  if (!guide) notFound();
  const all = await getActiveSoftware();
  const bySlug = new Map(all.map((e) => [e.slug, e]));
  const picks = guide.picks
    .map((p) => ({ note: p.note, entry: bySlug.get(p.slug) }))
    .filter((p) => p.entry);

  return (
    <div className="wrap">
      <p className="crumb">
        <Link href="/">Home</Link> › <Link href="/guides">Guides</Link> › {guide.title}
      </p>
      <div className="page-head">
        <p className="guide-kicker">{guide.kicker}</p>
        <h1>{guide.title}</h1>
      </div>
      <div className="prose" style={{ maxWidth: 760 }}>
        {guide.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div style={{ maxWidth: 860 }}>
        {picks.map((p, i) => (
          <article className="guide-pick" key={p.entry.slug}>
            <span className="guide-rank">{i + 1}</span>
            <div>
              <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 8 }}>
                <AppTile entry={p.entry} size="md" />
                <div>
                  <h3>
                    <Link href={`/software/${p.entry.slug}`}>{p.entry.name}</Link>
                  </h3>
                  <LicenseBadge license={p.entry.license} />
                </div>
              </div>
              <p>{p.note}</p>
              <a
                className="dl-btn"
                href={downloadHref(p.entry)}
                target={downloadTarget(p.entry)}
                rel={downloadRel(p.entry)}
                aria-label={`${downloadLabel(p.entry)} ${p.entry.name}`}
              >
                <DownloadArrow /> {downloadLabel(p.entry)}
              </a>{" "}
              <Link href={`/software/${p.entry.slug}`} style={{ fontWeight: 600, color: "var(--tang-deep)" }}>
                Full page →
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="prose" style={{ maxWidth: 760, marginTop: 26 }}>
        {guide.outro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}
