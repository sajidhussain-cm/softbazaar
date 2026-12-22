import Link from "next/link";
import { jsonLdScript } from "../../../../../lib/json-ld";
import OnwardBand from "../../../../../components/OnwardBand";
import { socialMeta } from "../../../../../lib/site";
import { notFound } from "next/navigation";
import CatalogBrowser from "../../../../../components/CatalogBrowser";
import {
  ANDROID_CATEGORIES,
  androidCategoryBySlug,
  isAndroidEntry,
} from "../../../../../lib/android-categories";
import { getActiveSoftware } from "../../../../../lib/software";
import { SITE_NAME, SITE_URL } from "../../../../../lib/site";

export function generateStaticParams() {
  return ANDROID_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = androidCategoryBySlug(params.slug);
  if (!cat) return {};
  const title = `${cat.name}: Android apps`;
  const description = `Get ${cat.name.toLowerCase()} apps for Android from their official listings, free and open-source titles, honestly labelled. ${cat.blurb}`;
  return {
    title,
    description,
    alternates: { canonical: `/android/category/${cat.slug}` },
    ...socialMeta(`${title} | SoftBazaar`, description, `/android/category/${cat.slug}`),
  };
}

export default async function AndroidCategoryPage({ params }) {
  const cat = androidCategoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getActiveSoftware())
    .filter((s) => isAndroidEntry(s) && s.androidCategory === cat.slug)
    .map((e, i) => ({ ...e, _idx: i }));


  // Breadcrumb structured data mirroring the visible crumb trail above
  // the title (Advanced SEO + GEO pass, 2026-12-22).
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Android apps","/android"],[cat.name,`/android/category/${cat.slug}`]].map(([name, path], i) => ({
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
        <Link href="/android">Android apps</Link> › {cat.name}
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
            <strong>No apps on this shelf yet.</strong> We are stocking it,
            every app has to earn its place with an official listing from
            its maker before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
      <OnwardBand
        cards={[
          { href: "/android/games", kicker: "Play", title: "Android games", blurb: "PUBG Mobile, Free Fire MAX and the rest of the famous titles, from their official Google Play listings." },
          { href: "/all?platform=android", kicker: "Everything", title: "All Android apps", blurb: "The whole Android catalogue on one page, famous names and open-source picks, honestly labelled." },
          { href: "/deals", kicker: "Free to keep", title: "Free deals", blurb: "Paid games that are free to keep right now on the official stores, verified before listing, gone when they end." },
          { href: "/", kicker: "For your PC", title: "PC software", blurb: "The same store, for the bigger screen: the best free software and the big paid names for Windows, Mac and Linux." },
        ]}
      />
    </div>
  );
}
