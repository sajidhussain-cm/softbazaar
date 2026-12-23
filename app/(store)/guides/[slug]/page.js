import Link from "next/link";
import { socialMeta } from "../../../../lib/site";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import { LicenseBadge, entryButtonProps } from "../../../../components/SoftwareCard";
import DownloadButton from "../../../../components/DownloadButton";
import { GUIDES, guideBySlug } from "../../../../lib/guides";
import { COMPARISONS, comparisonSlug } from "../../../../lib/comparisons";
import { getActiveSoftware } from "../../../../lib/software";

// Prebuilt + 5-minute revalidate (speed fix, 2026-12-23), like the rest
// of the storefront.
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function readingMinutes(text) {
  const words = String(text || "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function Byline({ date, minutes }) {
  const d = date ? new Date(`${date}T00:00:00`) : null;
  const when =
    d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
      : null;
  return (
    <p className="byline">
      By <strong>Sajid Hussain</strong>
      {when ? <> · {when}</> : null}
      {minutes ? <> · {minutes} min read</> : null}
    </p>
  );
}

export async function generateMetadata({ params }) {
  const guide = guideBySlug(params.slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    ...socialMeta(`${guide.title} | SoftBazaar`, guide.description, `/guides/${guide.slug}`),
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
        <Byline
          date={guide.date}
          minutes={readingMinutes(
            [
              ...guide.intro,
              ...guide.picks.map((p) => p.note),
              ...guide.outro,
            ].join(" ")
          )}
        />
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
              <DownloadButton {...entryButtonProps(p.entry)} />{" "}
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
      <RelatedGuides guide={guide} bySlug={bySlug} />
    </div>
  );
}

// Related reading (retest #16/N6): the other guides, plus any
// head-to-head comparison that involves a title this guide picks.
function RelatedGuides({ guide, bySlug }) {
  const pickSlugs = new Set(guide.picks.map((p) => p.slug));
  const otherGuides = GUIDES.filter((g) => g.slug !== guide.slug);
  const relatedComparisons = COMPARISONS.filter(
    (c) => pickSlugs.has(c.a) || pickSlugs.has(c.b)
  );
  if (!otherGuides.length && !relatedComparisons.length) return null;
  return (
    <section className="related">
      <h2>Keep reading</h2>
      <div className="guide-grid">
        {otherGuides.map((g) => (
          <Link key={g.slug} className="guide-card" href={`/guides/${g.slug}`}>
            <span className="guide-kicker">{g.kicker}</span>
            <h3>{g.title}</h3>
            <p>{g.description}</p>
          </Link>
        ))}
        {relatedComparisons.map((c) => {
          const a = bySlug.get(c.a);
          const b = bySlug.get(c.b);
          if (!a || !b) return null;
          return (
            <Link
              key={comparisonSlug(c)}
              className="guide-card"
              href={`/compare/${comparisonSlug(c)}`}
            >
              <span className="guide-kicker">Head to head</span>
              <h3>
                {a.name} vs {b.name}
              </h3>
              <p>{c.intro.split(". ")[0]}.</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
