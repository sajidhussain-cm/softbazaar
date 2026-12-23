import Link from "next/link";
import { socialMeta } from "../../../../lib/site";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import { LicenseBadge, entryButtonProps } from "../../../../components/SoftwareCard";
import DownloadButton from "../../../../components/DownloadButton";
import { COMPARISONS, comparisonBySlug, comparisonSlug } from "../../../../lib/comparisons";
import { GUIDES } from "../../../../lib/guides";
import { getActiveSoftware, getSoftwareBySlug } from "../../../../lib/software";
import { Byline, readingMinutes } from "../../guides/[slug]/page";

// Prebuilt + 5-minute revalidate (speed fix, 2026-12-23), like the rest
// of the storefront.
export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ pair: comparisonSlug(c) }));
}

export async function generateMetadata({ params }) {
  const c = comparisonBySlug(params.pair);
  if (!c) return {};
  const a = await getSoftwareBySlug(c.a);
  const b = await getSoftwareBySlug(c.b);
  if (!a || !b) return {};
  const title = `${a.name} vs ${b.name}: which should you download?`;
  return {
    title,
    description: c.intro,
    alternates: { canonical: `/compare/${comparisonSlug(c)}` },
    ...socialMeta(`${title} | SoftBazaar`, c.intro, `/compare/${comparisonSlug(c)}`),
  };
}

function priceLabel(entry) {
  if (entry.price) return entry.price;
  if (entry.license === "Paid") return "Paid";
  if (entry.license === "Paid · Free Trial") return "Paid, free trial available";
  return "Free";
}

export default async function ComparePage({ params }) {
  const c = comparisonBySlug(params.pair);
  if (!c) notFound();
  const a = await getSoftwareBySlug(c.a);
  const b = await getSoftwareBySlug(c.b);
  if (!a || !b) notFound();
  const all = await getActiveSoftware();
  const names = new Map(all.map((e) => [e.slug, e.name]));
  const nameOf = (slug) => names.get(slug) || slug;

  const rows = [
    ["License", a.license, b.license],
    ["Price", priceLabel(a), priceLabel(b)],
    ["Developer", a.developer, b.developer],
    ["Platforms", a.platforms.join(", "), b.platforms.join(", ")],
    ["In one line", a.tagline, b.tagline],
  ];

  const side = (entry) => (
    <div className="vs-side">
      <AppTile entry={entry} size="md" />
      <div>
        <h2>
          <Link href={`/software/${entry.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
            {entry.name}
          </Link>
        </h2>
        <LicenseBadge license={entry.license} />
      </div>
    </div>
  );

  return (
    <div className="wrap">
      <p className="crumb">
        <Link href="/">Home</Link> › <Link href="/compare">Comparisons</Link> › {a.name} vs {b.name}
      </p>
      <div className="page-head">
        <h1>{a.name} vs {b.name}</h1>
        <p>{c.intro}</p>
        <Byline
          date={c.date}
          minutes={readingMinutes([c.intro, ...c.verdict].join(" "))}
        />
      </div>

      <div className="vs-heads">
        {side(a)}
        <span className="vs-mid" aria-hidden="true">VS</span>
        {side(b)}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="vs-table">
          <thead>
            <tr>
              <th scope="col"> </th>
              <th scope="col">{a.name}</th>
              <th scope="col">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, va, vb]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{va}</td>
                <td>{vb}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">What it does well</th>
              <td>
                <ul className="feature-list" style={{ margin: 0 }}>
                  {a.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </td>
              <td>
                <ul className="feature-list" style={{ margin: 0 }}>
                  {b.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </td>
            </tr>
            <tr>
              <th scope="row">Get it</th>
              <td>
                <DownloadButton {...entryButtonProps(a)} />
              </td>
              <td>
                <DownloadButton {...entryButtonProps(b)} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="prose" style={{ maxWidth: 760, marginTop: 22 }}>
        <h2>The verdict</h2>
        {c.verdict.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p>
          Full pages: <Link href={`/software/${a.slug}`}>{a.name}</Link> ·{" "}
          <Link href={`/software/${b.slug}`}>{b.name}</Link>
        </p>
      </div>
      <RelatedComparisons current={c} a={a} b={b} nameOf={nameOf} />
    </div>
  );
}

// Related reading (retest #16/N6): the other head-to-heads, plus any
// guide that picks either of these two titles.
function RelatedComparisons({ current, a, b, nameOf }) {
  const others = COMPARISONS.filter((x) => x !== current);
  const guides = GUIDES.filter((g) =>
    g.picks.some((p) => p.slug === a.slug || p.slug === b.slug)
  );
  if (!others.length && !guides.length) return null;
  return (
    <section className="related">
      <h2>Keep reading</h2>
      <div className="guide-grid">
        {others.map((x) => (
          <Link
            key={comparisonSlug(x)}
            className="guide-card"
            href={`/compare/${comparisonSlug(x)}`}
          >
            <span className="guide-kicker">Head to head</span>
            <h3>
              {nameOf(x.a)} vs {nameOf(x.b)}
            </h3>
            <p>{x.intro.split(". ")[0]}.</p>
          </Link>
        ))}
        {guides.map((g) => (
          <Link key={g.slug} className="guide-card" href={`/guides/${g.slug}`}>
            <span className="guide-kicker">{g.kicker}</span>
            <h3>{g.title}</h3>
            <p>{g.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
