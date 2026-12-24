import Link from "next/link";
import { jsonLdScript } from "../../../../lib/json-ld";
import OnwardBand from "../../../../components/OnwardBand";
import { notFound, redirect } from "next/navigation";
import CatalogBrowser from "../../../../components/CatalogBrowser";
import { CATEGORIES, categoryBySlug } from "../../../../lib/categories";
import { getByCategory } from "../../../../lib/software";
import { SITE_NAME, SITE_URL, socialMeta, trimDescription } from "../../../../lib/site";

export function generateStaticParams() {
  // android-apps is data-only in CATEGORIES (it keys the catalog
  // entries); its page is the /android storefront, reached by redirect.
  // pc-games / android-games are the same pattern (games sections,
  // 2026-12-04): their pages are /games and /android/games.
  return CATEGORIES.filter(
    (c) => !["android-apps", "pc-games", "android-games"].includes(c.slug)
  ).map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({ params }) {
  // Android apps have their own storefront (platform split, 2026-12-04).
  if (params.slug === "android-apps") return {};
  // Games have their own storefronts (games sections, 2026-12-04).
  if (params.slug === "pc-games" || params.slug === "android-games") return {};
  const cat = categoryBySlug(params.slug);
  if (!cat) return {};
  // The extension shelf (expansion, 2026-12-04) gets honest metadata of
  // its own — an add-on is not a "PC download" either.
  const lead = {
    "browser-extensions":
      "Add browser extensions from their official store pages, free add-ons, honestly labelled.",
  }[cat.slug];
  const title = `${cat.name}: downloads`;
  const description = trimDescription(
    lead
      ? `${lead} ${cat.blurb}`
      : `Download ${cat.name.toLowerCase()} software for your PC, free and paid titles, honestly labelled. ${cat.blurb} Every download comes directly from the developer.`
  );
  return {
    title,
    description,
    alternates: { canonical: `/category/${cat.slug}` },
    ...socialMeta(`${title} | SoftBazaar`, description, `/category/${cat.slug}`),
  };
}

export default async function CategoryPage({ params }) {
  // The old mixed shelf URL now lands on the Android storefront.
  if (params.slug === "android-apps") redirect("/android");
  // Games categories land on the games storefronts.
  if (params.slug === "pc-games") redirect("/games");
  if (params.slug === "android-games") redirect("/android/games");
  const cat = categoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getByCategory(cat.slug)).map((e, i) => ({
    ...e,
    _idx: i,
  }));


  // Breadcrumb structured data mirroring the visible crumb trail above
  // the title (Advanced SEO + GEO pass, 2026-12-22).
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home","/"],["All software","/all"],[cat.name,`/category/${cat.slug}`]].map(([name, path], i) => ({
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
        <Link href="/">Home</Link> › <Link href="/all">All software</Link> ›{" "}
        {cat.name}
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
            <strong>No titles on this shelf yet.</strong> We are stocking it,
            every title has to earn its place with an official download from
            its developer before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
      <OnwardBand
        cards={[
          { href: "/deals", kicker: "Free to keep", title: "Free deals", blurb: "Paid games that are free to keep right now on the official stores, verified before listing, gone when they end." },
          { href: "/compare", kicker: "Head to head", title: "Comparisons", blurb: "The famous rivals side by side, the facts, and a plain verdict on which one to pick." },
          { href: "/all", kicker: "Everything", title: "All software", blurb: "The whole PC catalogue on one page, free and paid, honestly labelled, straight from the developers." },
          { href: "/games", kicker: "Play", title: "PC games", blurb: "Fortnite, GTA V, Minecraft and the rest of the famous names, each linked to its official store." },
        ]}
      />
    </div>
  );
}
