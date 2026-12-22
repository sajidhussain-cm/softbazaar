import Link from "next/link";
import { jsonLdScript } from "../../../../../../lib/json-ld";
import OnwardBand from "../../../../../../components/OnwardBand";
import { socialMeta } from "../../../../../../lib/site";
import { notFound } from "next/navigation";
import CatalogBrowser from "../../../../../../components/CatalogBrowser";
import {
  ANDROID_GAME_CATEGORIES,
  androidGameCategoryBySlug,
  isAndroidGame,
} from "../../../../../../lib/game-categories";
import { getActiveSoftware } from "../../../../../../lib/software";
import { SITE_NAME, SITE_URL } from "../../../../../../lib/site";

export function generateStaticParams() {
  return ANDROID_GAME_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = androidGameCategoryBySlug(params.slug);
  if (!cat) return {};
  const title = `${cat.name}: Android games`;
  const description = `Get ${cat.name.toLowerCase()} games for Android from their official Google Play listings, free and paid titles, honestly labelled. ${cat.blurb}`;
  return {
    title,
    description,
    alternates: { canonical: `/android/games/category/${cat.slug}` },
    ...socialMeta(`${title} | SoftBazaar`, description, `/android/games/category/${cat.slug}`),
  };
}

export default async function AndroidGameCategoryPage({ params }) {
  const cat = androidGameCategoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getActiveSoftware())
    .filter((s) => isAndroidGame(s) && s.gameCategory === cat.slug)
    .map((e, i) => ({ ...e, _idx: i }));


  // Breadcrumb structured data mirroring the visible crumb trail above
  // the title (Advanced SEO + GEO pass, 2026-12-22).
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Android games","/android/games"],[cat.name,`/android/games/category/${cat.slug}`]].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE_URL}${path === "/" ? "" : path}`,
    })),
  };

  return (
    <div className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbLd) }}
      />
      <p className="crumb" style={{ paddingTop: 22 }}>
        <Link href="/android/games">Android games</Link> › {cat.name}
      </p>
      <div className="page-head">
        <h1>{cat.name}</h1>
        <p>{cat.blurb}</p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        {entries.length ? (
          <CatalogBrowser entries={entries} pageSize={60} />
        ) : (
          <p className="empty">
            <strong>No games on this shelf yet.</strong> We are stocking it,
            every game has to earn its place with an official Google Play
            listing before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
      <OnwardBand
        cards={[
          { href: "/free-games", kicker: "Free to keep", title: "Free games", blurb: "Where the genuinely free games live: Epic's weekly giveaway, Steam's free-to-play shelves and GOG's free corner." },
          { href: "/deals", kicker: "Ending soon", title: "Free deals", blurb: "Paid games that are free to keep right now, each with its normal price and the moment the offer ends." },
          { href: "/android", kicker: "Not just games", title: "Android apps", blurb: "The apps your phone deserves, famous names and open-source picks, each from its official listing." },
          { href: "/android/games", kicker: "Everything", title: "All Android games", blurb: "Every genre shelf in the Android games storefront, from battle royale to racing." },
        ]}
      />
    </div>
  );
}
