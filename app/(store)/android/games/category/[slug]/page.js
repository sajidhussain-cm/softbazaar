import Link from "next/link";
import { notFound } from "next/navigation";
import CatalogBrowser from "../../../../../../components/CatalogBrowser";
import {
  ANDROID_GAME_CATEGORIES,
  androidGameCategoryBySlug,
  isAndroidGame,
} from "../../../../../../lib/game-categories";
import { getActiveSoftware } from "../../../../../../lib/software";
import { SITE_NAME } from "../../../../../../lib/site";

export function generateStaticParams() {
  return ANDROID_GAME_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = androidGameCategoryBySlug(params.slug);
  if (!cat) return {};
  return {
    title: `${cat.name} — Android games`,
    description: `Get ${cat.name.toLowerCase()} games for Android from their official Google Play listings — free and paid titles, honestly labelled. ${cat.blurb}`,
    alternates: { canonical: `/android/games/category/${cat.slug}` },
  };
}

export default async function AndroidGameCategoryPage({ params }) {
  const cat = androidGameCategoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = (await getActiveSoftware())
    .filter((s) => isAndroidGame(s) && s.gameCategory === cat.slug)
    .map((e, i) => ({ ...e, _idx: i }));

  return (
    <div className="wrap">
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
            <strong>No games on this shelf yet.</strong> We are stocking it —
            every game has to earn its place with an official Google Play
            listing before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
    </div>
  );
}
