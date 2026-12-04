import Link from "next/link";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import AdSlot from "../../../../components/AdSlot";
import SoftwareCard, { LicenseBadge, isPaidLicense, entryButtonProps } from "../../../../components/SoftwareCard";
import DownloadButton from "../../../../components/DownloadButton";
import SupportNote from "../../../../components/SupportNote";
import ReviewSection from "../../../../components/ReviewSection";
import ShareRow from "../../../../components/ShareRow";
import { categoryBySlug } from "../../../../lib/categories";
import {
  androidCategoryBySlug,
  isAndroidEntry,
} from "../../../../lib/android-categories";
import { getActiveSoftware, getSoftwareBySlug } from "../../../../lib/software";
import { getApprovedReviews } from "../../../../lib/store";
import { rivalsFor } from "../../../../lib/rivals";
import { SITE_URL } from "../../../../lib/site";

export async function generateMetadata({ params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) return {};
  const paid = isPaidLicense(entry.license);
  const trial = entry.license === "Paid · Free Trial";
  const storeApp =
    entry.category === "android-apps" || entry.category === "browser-extensions";
  return {
    title: paid
      ? `${entry.name} — official download`
      : storeApp
        ? `${entry.name} — official listing`
        : `${entry.name} — free download`,
    description: paid
      ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from ${entry.developer}'s official page — paid software${trial ? ", free trial available" : ""}.`
      : storeApp
        ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from its official store listing.`
        : `${entry.tagline} ${entry.description.split(". ")[0]}. Download ${entry.name} free, directly from ${entry.developer}.`,
    alternates: { canonical: `/software/${entry.slug}` },
  };
}

export default async function SoftwarePage({ params }) {
  const [entry, reviews] = await Promise.all([
    getSoftwareBySlug(params.slug),
    getApprovedReviews(params.slug),
  ]);
  if (!entry) notFound();
  const cat = categoryBySlug(entry.category);
  const android = isAndroidEntry(entry);
  const androidCat = android ? androidCategoryBySlug(entry.androidCategory) : null;
  const all = await getActiveSoftware();
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  // Alternatives: hand-mapped genuine rivals first, then the rest of the
  // category — real catalog titles only, never the title itself. For an
  // Android app the "rest of the category" is its own Android shelf
  // first, then the wider Android store — never PC titles.
  const rivalSlugs = rivalsFor(entry.slug).filter((s) => bySlug.has(s));
  const seen = new Set([entry.slug, ...rivalSlugs]);
  const alternatives = [
    ...rivalSlugs.map((s) => bySlug.get(s)),
    ...all.filter(
      (s) =>
        !seen.has(s.slug) &&
        (android
          ? isAndroidEntry(s) && s.androidCategory === entry.androidCategory
          : s.category === entry.category)
    ),
    ...all.filter(
      (s) =>
        !seen.has(s.slug) &&
        (android
          ? isAndroidEntry(s) && s.androidCategory !== entry.androidCategory
          : false)
    ),
  ].slice(0, 8);
  const average = reviews.length
    ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length
    : 0;
  const pageUrl = `${SITE_URL}/software/${entry.slug}`;
  // Aggregate rating markup is emitted ONLY when at least one approved,
  // genuinely submitted review exists — never seeded, never estimated.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: entry.name,
    applicationCategory: cat ? cat.name : undefined,
    operatingSystem: entry.platforms.join(", "),
    ...(reviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(average.toFixed(1)),
            reviewCount: reviews.length,
          },
        }
      : {}),
  };

  return (
    <div className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="crumb">
        {android ? (
          <>
            <Link href="/android">Android apps</Link>
            {androidCat ? (
              <>
                {" "}›{" "}
                <Link href={`/android/category/${androidCat.slug}`}>
                  {androidCat.name}
                </Link>
              </>
            ) : null}
          </>
        ) : (
          <>
            <Link href="/">Home</Link>
            {cat ? (
              <>
                {" "}› <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
              </>
            ) : null}
          </>
        )}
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
          <DownloadButton {...entryButtonProps(entry, "detail")} big />
          <SupportNote />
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
            {entry.version ? (
              <div>
                <dt>Version</dt>
                <dd>{entry.version}</dd>
              </div>
            ) : null}
            {entry.fileSize ? (
              <div>
                <dt>Download size</dt>
                <dd>{entry.fileSize}</dd>
              </div>
            ) : null}
            {entry.windowsVersions ? (
              <div>
                <dt>Windows</dt>
                <dd>{entry.windowsVersions}</dd>
              </div>
            ) : null}
            <div>
              <dt>Platforms</dt>
              <dd>{entry.platforms.join(", ")}</dd>
            </div>
            {android && androidCat ? (
              <div>
                <dt>Category</dt>
                <dd>
                  <Link href={`/android/category/${androidCat.slug}`}>
                    {androidCat.name}
                  </Link>{" "}
                  · <Link href="/android">Android apps</Link>
                </dd>
              </div>
            ) : cat ? (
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
                {entry.price ? (
                  <>
                    {entry.price}
                    <span className="price-note">
                      {" "}
                      — checked Dec 2026 on{" "}
                      {entry.priceUrl ? (
                        <a href={entry.priceUrl} target="_blank" rel="noopener">
                          the developer&rsquo;s pricing page
                        </a>
                      ) : (
                        "the developer's pricing page"
                      )}
                    </span>
                  </>
                ) : entry.license === "Paid" ? (
                  "Paid"
                ) : entry.license === "Paid · Free Trial" ? (
                  "Paid — free trial available"
                ) : (
                  "Free"
                )}
              </dd>
            </div>
          </dl>
          <AdSlot variant="sidebar" />
          <p className="report-line">
            Something wrong with this listing?{" "}
            <Link href={`/report?software=${entry.slug}`}>Report an issue</Link>
          </p>
        </aside>
      </div>

      <ShareRow name={entry.name} url={pageUrl} />

      <ReviewSection
        slug={entry.slug}
        softwareName={entry.name}
        reviews={reviews}
        average={average}
      />

      {alternatives.length ? (
        <section className="shelf">
          <div className="shelf-head">
            <h2>Alternatives to {entry.name}</h2>
            {android && androidCat ? (
              <Link href={`/android/category/${androidCat.slug}`}>
                See all {androidCat.name}
              </Link>
            ) : cat ? (
              <Link href={`/category/${cat.slug}`}>See all {cat.name}</Link>
            ) : null}
          </div>
          <div className="grid">
            {alternatives.map((e) => (
              <SoftwareCard key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
