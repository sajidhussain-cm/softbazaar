import Link from "next/link";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import AdSlot from "../../../../components/AdSlot";
import SoftwareCard, { LicenseBadge, DownloadArrow, isPaidLicense, downloadHref } from "../../../../components/SoftwareCard";
import { categoryBySlug } from "../../../../lib/categories";
import { getActiveSoftware, getSoftwareBySlug } from "../../../../lib/software";

export async function generateMetadata({ params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) return {};
  const paid = isPaidLicense(entry.license);
  const trial = entry.license === "Paid · Free Trial";
  return {
    title: paid ? `${entry.name} — official download` : `${entry.name} — free download`,
    description: paid
      ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from ${entry.developer}'s official page — paid software${trial ? ", free trial available" : ""}.`
      : `${entry.tagline} ${entry.description.split(". ")[0]}. Download ${entry.name} free, directly from ${entry.developer}.`,
    alternates: { canonical: `/software/${entry.slug}` },
  };
}

export default async function SoftwarePage({ params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) notFound();
  const cat = categoryBySlug(entry.category);
  const all = await getActiveSoftware();
  const similar = all
    .filter((s) => s.category === entry.category && s.slug !== entry.slug)
    .slice(0, 4);

  return (
    <div className="wrap">
      <p className="crumb">
        <Link href="/">Home</Link>
        {cat ? (
          <>
            {" "}› <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
          </>
        ) : null}
        {" "}› {entry.name}
      </p>

      <div className="detail-hero">
        <AppTile entry={entry} size="lg" />
        <div className="detail-hero-text">
          <h1>{entry.name}</h1>
          <p className="detail-tag">{entry.tagline}</p>
          <div className="badge-row">
            <LicenseBadge license={entry.license} />
            {entry.platforms.map((p) => (
              <span className="badge" key={p}>{p}</span>
            ))}
          </div>
          <p className="detail-dev">By {entry.developer}</p>
        </div>
      </div>

      <div className="detail-cols">
        <div>
          <h2>About {entry.name}</h2>
          <p>{entry.description}</p>
          {entry.features?.length ? (
            <>
              <h2>What it does well</h2>
              <ul className="feature-list">
                {entry.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <aside className="dl-card" aria-label={`Download ${entry.name}`}>
          <a className="dl-btn big" href={downloadHref(entry)} target="_blank" rel="noopener">
            <DownloadArrow />{" "}
            {isPaidLicense(entry.license)
              ? `Get ${entry.name} from the official site`
              : `Download ${entry.name}`}
          </a>
          <p className="honest">
            Official download from the developer — always the latest safe version.
          </p>
          {isPaidLicense(entry.license) ? (
            <p className="paid-note">
              <strong>{entry.name} is paid software.</strong>{" "}
              {entry.license === "Paid · Free Trial"
                ? `${entry.developer} offers a free trial — this button takes you to ${entry.developer}'s official page, where the trial and the paid plans live.`
                : `This button takes you to ${entry.developer}'s official page, where the paid plans live.`}
            </p>
          ) : null}
          <dl className="info-list">
            <div>
              <dt>Developer</dt>
              <dd>{entry.developer}</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>{entry.license}</dd>
            </div>
            <div>
              <dt>Platforms</dt>
              <dd>{entry.platforms.join(", ")}</dd>
            </div>
            {cat ? (
              <div>
                <dt>Category</dt>
                <dd>
                  <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Price</dt>
              <dd>
                {entry.license === "Paid"
                  ? "Paid"
                  : entry.license === "Paid · Free Trial"
                    ? "Paid — free trial available"
                    : "Free"}
              </dd>
            </div>
          </dl>
          <AdSlot variant="sidebar" />
        </aside>
      </div>

      {similar.length ? (
        <section className="shelf">
          <div className="shelf-head">
            <h2>Similar software</h2>
            {cat ? <Link href={`/category/${cat.slug}`}>See all {cat.name}</Link> : null}
          </div>
          <div className="grid">
            {similar.map((e) => (
              <SoftwareCard key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
