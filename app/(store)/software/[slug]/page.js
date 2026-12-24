import Link from "next/link";
import { notFound } from "next/navigation";
import AppTile from "../../../../components/AppTile";
import AdSlot from "../../../../components/AdSlot";
import SoftwareCard, { EntryStats, LicenseBadge, NewBadge, TypeBadge, isPaidLicense, entryButtonProps, GATEWAY_DOWNLOADS_DISPLAY_MIN } from "../../../../components/SoftwareCard";
import { WishlistButton } from "../../../../components/Wishlist";
import DownloadButton from "../../../../components/DownloadButton";
import SupportNote from "../../../../components/SupportNote";
import ReviewSection from "../../../../components/ReviewSection";
import ShareRow from "../../../../components/ShareRow";
import { categoryBySlug } from "../../../../lib/categories";
import {
  androidCategoryBySlug,
  isAndroidEntry,
} from "../../../../lib/android-categories";
import {
  androidGameCategoryBySlug,
  isGameEntry,
  isPcGame,
  pcGameCategoryBySlug,
} from "../../../../lib/game-categories";
import { getActiveSoftware, getSoftwareBySlug } from "../../../../lib/software";
import { getApprovedReviews } from "../../../../lib/store";
import { rivalsFor } from "../../../../lib/rivals";
import { SITE_URL, socialMeta, trimDescription } from "../../../../lib/site";
import { DEALS } from "../../../../lib/deals";
import { jsonLdScript } from "../../../../lib/json-ld";

// On-demand ISR (speed fix, 2026-12-23): no pages are prebuilt, but each
// product page is cached after its first visit and refreshed every
// 5 minutes via the root layout revalidate, instead of a fresh server
// render for every visitor.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) return {};
  const paid = isPaidLicense(entry.license);
  const trial = entry.license === "Paid · Free Trial";
  const game = isGameEntry(entry);
  const storeApp =
    entry.category === "android-apps" || entry.category === "browser-extensions";
  // Platform in the title: the same name exists as PC, Android and
  // extension entries (Minecraft, Roblox, Bitwarden...), and identical
  // titles made those pages look like duplicates to search engines.
  const platformLabel =
    entry.category === "android-apps" || entry.category === "android-games"
      ? " for Android"
      : entry.category === "browser-extensions"
        ? " browser extension"
        : entry.category === "pc-games"
          ? " for PC"
          : "";
  const title =
    paid && !game
      ? `${entry.name}${platformLabel}: official download`
      : storeApp || game
        ? `${entry.name}${platformLabel}: official listing`
        : `${entry.name}${platformLabel}: free download`;
  const description = trimDescription(
    game
      ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from its official store page, SoftBazaar never hosts game files.`
      : paid
        ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from ${entry.developer}'s official page, paid software${trial ? ", free trial available" : ""}.`
        : storeApp
          ? `${entry.tagline} ${entry.description.split(". ")[0]}. Get ${entry.name} from its official store listing.`
          : `${entry.tagline} ${entry.description.split(". ")[0]}. Download ${entry.name} free, directly from ${entry.developer}.`
  );
  return {
    title,
    description,
    alternates: { canonical: `/software/${entry.slug}` },
    ...socialMeta(`${title} | SoftBazaar`, description, `/software/${entry.slug}`),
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
  // Games (2026-12-04): a game's shelf is its genre within its own games
  // storefront; alternatives stay inside that storefront, genre first.
  const game = isGameEntry(entry);
  const pcGame = isPcGame(entry);
  const gameCat = game
    ? pcGame
      ? pcGameCategoryBySlug(entry.gameCategory)
      : androidGameCategoryBySlug(entry.gameCategory)
    : null;
  const all = await getActiveSoftware();
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  // Alternatives: hand-mapped genuine rivals first, then the rest of the
  // category — real catalog titles only, never the title itself. For an
  // Android app the "rest of the category" is its own Android shelf
  // first, then the wider Android store — never PC titles.
  const rivalSlugs = rivalsFor(entry.slug).filter((s) => bySlug.has(s));
  const seen = new Set([entry.slug, ...rivalSlugs]);
  const sameShelf = (s) => {
    if (game) return s.category === entry.category && s.gameCategory === entry.gameCategory;
    if (android) return isAndroidEntry(s) && s.androidCategory === entry.androidCategory;
    return s.category === entry.category;
  };
  const widerShelf = (s) => {
    if (game) return s.category === entry.category && s.gameCategory !== entry.gameCategory;
    if (android) return isAndroidEntry(s) && s.androidCategory !== entry.androidCategory;
    return false;
  };
  const alternatives = [
    ...rivalSlugs.map((s) => bySlug.get(s)),
    ...all.filter((s) => !seen.has(s.slug) && sameShelf(s)),
    ...all.filter((s) => !seen.has(s.slug) && widerShelf(s)),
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
    description: entry.description,
    url: pageUrl,
    applicationCategory: game ? "Game" : cat ? cat.name : undefined,
    operatingSystem: entry.platforms.join(", "),
    author: { "@type": "Organization", name: entry.developer },
    ...(entry.version ? { softwareVersion: entry.version } : {}),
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
  // Breadcrumb structured data mirroring the visible crumb trail above
  // the title (SEO/GEO pass, 2026-12-20) — same shelves, same order.
  const crumbTrail = game
    ? [
        { name: pcGame ? "PC games" : "Android games", path: pcGame ? "/games" : "/android/games" },
        ...(gameCat
          ? [{ name: gameCat.name, path: pcGame ? `/games/category/${gameCat.slug}` : `/android/games/category/${gameCat.slug}` }]
          : []),
      ]
    : android
      ? [
          { name: "Android apps", path: "/android" },
          ...(androidCat ? [{ name: androidCat.name, path: `/android/category/${androidCat.slug}` }] : []),
        ]
      : [
          { name: "Home", path: "/" },
          ...(cat ? [{ name: cat.name, path: `/category/${cat.slug}` }] : []),
        ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ...crumbTrail.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: `${SITE_URL}${c.path === "/" ? "" : c.path}`,
      })),
      {
        "@type": "ListItem",
        position: crumbTrail.length + 1,
        name: entry.name,
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbLd) }}
      />
      <p className="crumb">
        {game ? (
          <>
            <Link href={pcGame ? "/games" : "/android/games"}>
              {pcGame ? "PC games" : "Android games"}
            </Link>
            {gameCat ? (
              <>
                {" "}›{" "}
                <Link
                  href={
                    pcGame
                      ? `/games/category/${gameCat.slug}`
                      : `/android/games/category/${gameCat.slug}`
                  }
                >
                  {gameCat.name}
                </Link>
              </>
            ) : null}
          </>
        ) : android ? (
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
            {entry.isNew ? <NewBadge /> : null}
            <TypeBadge entry={entry} />
            {entry.platforms.map((p) => (
              <span className="badge" key={p}>{p}</span>
            ))}
          </div>
          <p className="detail-dev">
            {[entry.categoryLabel, `By ${entry.developer}`].filter(Boolean).join(" · ")}
          </p>
          <EntryStats entry={entry} className="detail-stats" />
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
          <WishlistButton slug={entry.slug} name={entry.name} variant="detail" />
          <SupportNote />
          {isPaidLicense(entry.license) ? (
            <p className="paid-note">
              <strong>{`${entry.name} is ${game ? "a paid game" : "paid software"}.`}</strong>{" "}
              {entry.license === "Paid · Free Trial"
                ? `${entry.developer} offers a free trial, this button takes you to ${entry.developer}'s official page, where the trial and the paid plans live.`
                : game
                  ? "This button takes you to the game's official store page, where the purchase happens, SoftBazaar never sells or hosts games itself."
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
            {entry.storeRating ? (
              <div>
                <dt>Google Play rating</dt>
                <dd>
                  ★ {Number(entry.storeRating).toFixed(1)}
                  {entry.storeReviews ? ` · ${entry.storeReviews} reviews` : ""}
                  <span className="price-note">, checked Dec 2026</span>
                </dd>
              </div>
            ) : null}
            {entry.storeDownloads ? (
              <div>
                <dt>Google Play downloads</dt>
                <dd>{entry.storeDownloads}</dd>
              </div>
            ) : null}
            {entry.publicStats?.rating || entry.publicStats?.ratingPct ? (
              <div>
                <dt>{entry.publicStats.source} rating</dt>
                <dd>
                  {entry.publicStats.rating
                    ? `★ ${Number(entry.publicStats.rating).toFixed(1)}`
                    : `${entry.publicStats.ratingPct}% positive`}
                  {entry.publicStats.reviews
                    ? ` · ${entry.publicStats.reviews} reviews`
                    : ""}
                  <span className="price-note">, checked Dec 2026</span>
                </dd>
              </div>
            ) : null}
            {entry.publicStats?.downloads ? (
              <div>
                <dt>
                  {entry.publicStats.downloadsLabel
                    ? entry.publicStats.downloadsLabel.replace(/^./, (c) => c.toUpperCase())
                    : "Downloads"}
                </dt>
                <dd>
                  {entry.publicStats.downloads}
                  <span className="price-note">
                    {" "}, {entry.publicStats.downloadsSource || entry.publicStats.source}
                  </span>
                </dd>
              </div>
            ) : null}
            {entry.publicStats?.popularity ? (
              <div>
                <dt>Popularity</dt>
                <dd>
                  {entry.publicStats.popularity}
                  <span className="price-note">
                    {" "}, {entry.publicStats.popularitySource || entry.publicStats.source}
                  </span>
                </dd>
              </div>
            ) : null}
            {entry.ratingCount > 0 ? (
              <div>
                <dt>Visitor rating</dt>
                <dd>
                  ★ {entry.rating.toFixed(1)} from {entry.ratingCount}{" "}
                  approved {entry.ratingCount === 1 ? "review" : "reviews"}
                </dd>
              </div>
            ) : null}
            {entry.downloads >= GATEWAY_DOWNLOADS_DISPLAY_MIN ? (
              <div>
                <dt>Downloads via SoftBazaar</dt>
                <dd>{entry.downloads.toLocaleString("en-US")}</dd>
              </div>
            ) : null}
            <div>
              <dt>Platforms</dt>
              <dd>{entry.platforms.join(", ")}</dd>
            </div>
            {game && gameCat ? (
              <div>
                <dt>Genre</dt>
                <dd>
                  <Link
                    href={
                      pcGame
                        ? `/games/category/${gameCat.slug}`
                        : `/android/games/category/${gameCat.slug}`
                    }
                  >
                    {gameCat.name}
                  </Link>{" "}
                  ·{" "}
                  <Link href={pcGame ? "/games" : "/android/games"}>
                    {pcGame ? "PC games" : "Android games"}
                  </Link>
                </dd>
              </div>
            ) : android && androidCat ? (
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
                     , checked Dec 2026 on{" "}
                      {entry.priceUrl ? (
                        <a href={entry.priceUrl} target="_blank" rel="noopener">
                          {game ? "the official store page" : "the developer’s pricing page"}
                        </a>
                      ) : game ? (
                        "the official store page"
                      ) : (
                        "the developer's pricing page"
                      )}
                    </span>
                  </>
                ) : entry.license === "Paid" ? (
                  "Paid"
                ) : entry.license === "Paid · Free Trial" ? (
                  "Paid, free trial available"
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
            {game && gameCat ? (
              <Link
                href={
                  pcGame
                    ? `/games/category/${gameCat.slug}`
                    : `/android/games/category/${gameCat.slug}`
                }
              >
                See all {gameCat.name}
              </Link>
            ) : android && androidCat ? (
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

      {/* The deals door (polish round, 2026-12-04): the same strip the
          homepage carries, closing the detail page too, a reader who
          came for one title leaves with the week's free-to-keep offers
          in view. Renders only while a verified deal is live. */}
      {DEALS.length ? (
        <Link className="deals-strip" href="/deals" style={{ marginTop: 36 }}>
          <span className="ds-kicker">Free deals</span>
          <span className="ds-title">
            {DEALS[0].title}, normally {DEALS[0].normalPrice}, free now
          </span>
          <span className="ds-ends">{DEALS[0].endsLabel}</span>
          {DEALS.length > 1 ? (
            <span className="ds-more">+ {DEALS.length - 1} more live deal{DEALS.length > 2 ? "s" : ""} →</span>
          ) : (
            <span className="ds-more">See the deal →</span>
          )}
        </Link>
      ) : null}
    </div>
  );
}
