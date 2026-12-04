import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import CatalogBrowser from "../../../../components/CatalogBrowser";
import { CATEGORIES, categoryBySlug } from "../../../../lib/categories";
import { getByCategory } from "../../../../lib/software";
import { SITE_NAME } from "../../../../lib/site";

export function generateStaticParams() {
  // android-apps is data-only in CATEGORIES (it keys the catalog
  // entries); its page is the /android storefront, reached by redirect.
  return CATEGORIES.filter((c) => c.slug !== "android-apps").map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({ params }) {
  // Android apps have their own storefront (platform split, 2026-12-04).
  if (params.slug === "android-apps") return {};
  const cat = categoryBySlug(params.slug);
  if (!cat) return {};
  // The extension shelf (expansion, 2026-12-04) gets honest metadata of
  // its own — an add-on is not a "PC download" either.
  const lead = {
    "browser-extensions":
      "Add browser extensions from their official store pages — free add-ons, honestly labelled.",
  }[cat.slug];
  return {
    title: `${cat.name} — downloads`,
    description: lead
      ? `${lead} ${cat.blurb}`
      : `Download ${cat.name.toLowerCase()} software for your PC — free and paid titles, honestly labelled. ${cat.blurb} Every download comes directly from the developer.`,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }) {
  // The old mixed shelf URL now lands on the Android storefront.
  if (params.slug === "android-apps") redirect("/android");
  const cat = categoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getByCategory(cat.slug)).map((e, i) => ({
    ...e,
    _idx: i,
  }));

  return (
    <div className="wrap">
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
            <strong>No titles on this shelf yet.</strong> We are stocking it —
            every title has to earn its place with an official download from
            its developer before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
    </div>
  );
}
