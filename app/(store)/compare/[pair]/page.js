import Link from "next/link";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import { LicenseBadge, DownloadArrow, downloadHref, downloadLabel, downloadTarget, downloadRel, isPaidLicense } from "../../../../components/SoftwareCard";
import { comparisonBySlug, comparisonSlug } from "../../../../lib/comparisons";
import { getSoftwareBySlug } from "../../../../lib/software";

export async function generateMetadata({ params }) {
  const c = comparisonBySlug(params.pair);
  if (!c) return {};
  const a = await getSoftwareBySlug(c.a);
  const b = await getSoftwareBySlug(c.b);
  if (!a || !b) return {};
  return {
    title: `${a.name} vs ${b.name} — which should you download?`,
    description: c.intro,
    alternates: { canonical: `/compare/${comparisonSlug(c)}` },
  };
}

function priceLabel(entry) {
  if (entry.license === "Paid") return "Paid";
  if (entry.license === "Paid · Free Trial") return "Paid — free trial available";
  return "Free";
}

export default async function ComparePage({ params }) {
  const c = comparisonBySlug(params.pair);
  if (!c) notFound();
  const a = await getSoftwareBySlug(c.a);
  const b = await getSoftwareBySlug(c.b);
  if (!a || !b) notFound();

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
                <a className="dl-btn" href={downloadHref(a)} target={downloadTarget(a)} rel={downloadRel(a)}>
                  <DownloadArrow /> {isPaidLicense(a.license) ? `Get ${a.name} from the official site` : `Download ${a.name}`}
                </a>
              </td>
              <td>
                <a className="dl-btn" href={downloadHref(b)} target={downloadTarget(b)} rel={downloadRel(b)}>
                  <DownloadArrow /> {isPaidLicense(b.license) ? `Get ${b.name} from the official site` : `Download ${b.name}`}
                </a>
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
    </div>
  );
}
