import Link from "next/link";
import { notFound } from "next/navigation";
import CatalogBrowser from "../../../../../components/CatalogBrowser";
import {
  ANDROID_CATEGORIES,
  androidCategoryBySlug,
  isAndroidEntry,
} from "../../../../../lib/android-categories";
import { getActiveSoftware } from "../../../../../lib/software";
import { SITE_NAME } from "../../../../../lib/site";

export function generateStaticParams() {
  return ANDROID_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = androidCategoryBySlug(params.slug);
  if (!cat) return {};
  return {
    title: `${cat.name} — Android apps`,
    description: `Get ${cat.name.toLowerCase()} apps for Android from their official listings — free and open-source titles, honestly labelled. ${cat.blurb}`,
    alternates: { canonical: `/android/category/${cat.slug}` },
  };
}

export default async function AndroidCategoryPage({ params }) {
  const cat = androidCategoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getActiveSoftware())
    .filter((s) => isAndroidEntry(s) && s.androidCategory === cat.slug)
    .map((e, i) => ({ ...e, _idx: i }));

  return (
    <div className="wrap">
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
            <strong>No apps on this shelf yet.</strong> We are stocking it —
            every app has to earn its place with an official listing from
            its maker before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
    </div>
  );
}
