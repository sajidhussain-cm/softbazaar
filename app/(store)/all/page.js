import CatalogBrowser from "../../../components/CatalogBrowser";
import { socialMeta } from "../../../lib/site";
import PlatformSwitch from "../../../components/PlatformSwitch";
import TypeSwitch from "../../../components/TypeSwitch";
import { CATEGORIES } from "../../../lib/categories";
import {
  ANDROID_CATEGORIES,
  isAndroidEntry,
  isPcEntry,
} from "../../../lib/android-categories";
import {
  ANDROID_GAME_CATEGORIES,
  PC_GAME_CATEGORIES,
  isAndroidGame,
  isGameEntry,
  isPcGame,
} from "../../../lib/game-categories";
import { getActiveSoftware } from "../../../lib/software";

export const metadata = {
  title: "All software — the full catalogue",
  description:
    "Every title on SoftBazaar in one place — free and paid, honestly labelled. Sort by most popular, highest rated, name or smallest size; filter by licence, platform and category. Every download comes directly from the developer.",
  alternates: { canonical: "/all" },
  ...socialMeta("All software — the full catalogue | SoftBazaar", "Every title on SoftBazaar in one place — free and paid, honestly labelled. Sort by most popular, highest rated, name or smallest size; filter by licence, platform and category. Every download comes directly from the developer.", "/all"),
};

// The full catalogue on one page (retest #6), split by platform
// (2026-12-04): the page opens on the PC catalogue — every PC title,
// PC categories — and the platform switch at the top flips it to the
// Android catalogue, where the category filter speaks Android shelves.
// The two never share one grid. Games sections (2026-12-04) add the
// second level: a type switch flips each platform between its software
// (or apps) and its games, whose category filter speaks genres.
export default async function AllSoftwarePage({ searchParams }) {
  const platform = searchParams?.platform === "android" ? "android" : "pc";
  const type = searchParams?.type === "games" ? "games" : "software";
  const all = await getActiveSoftware();
  const pcSoftware = all.filter((e) => isPcEntry(e) && !isGameEntry(e));
  const androidApps = all.filter(isAndroidEntry);
  const pcGames = all.filter(isPcGame);
  const androidGames = all.filter(isAndroidGame);

  const switches = (
    <div className="all-switch">
      <PlatformSwitch
        active={platform}
        pcHref={type === "games" ? "/all?type=games" : "/all"}
        androidHref={type === "games" ? "/all?platform=android&type=games" : "/all?platform=android"}
      />
      <TypeSwitch
        active={type}
        softwareLabel={platform === "android" ? "Apps" : "Software"}
        softwareHref={platform === "android" ? "/all?platform=android" : "/all"}
        gamesHref={platform === "android" ? "/all?platform=android&type=games" : "/all?type=games"}
      />
    </div>
  );

  if (platform === "android" && type === "games") {
    // The browser filters on `category`; games carry their genre in
    // `gameCategory`, so it is presented as the category for this view
    // only — slugs, links and cards are untouched.
    const entries = androidGames.map((e, i) => ({ ...e, category: e.gameCategory, _idx: i }));
    return (
      <div className="wrap">
        {switches}
        <div className="page-head">
          <h1>All Android games</h1>
          <p>
            The whole phone games shelf on one page — genre by genre,
            every one linked to its official Google Play listing. Looking
            for PC games? They have a shelf of their own, one switch away.
          </p>
        </div>
        <section className="shelf" style={{ paddingTop: 22 }}>
          <CatalogBrowser entries={entries} categories={ANDROID_GAME_CATEGORIES} />
        </section>
      </div>
    );
  }

  if (platform === "android") {
    // The browser filters on `category`; Android entries carry their
    // shelf in `androidCategory`, so it is presented as the category
    // for this view only — slugs, links and cards are untouched.
    const entries = androidApps.map((e, i) => ({ ...e, category: e.androidCategory, _idx: i }));
    return (
      <div className="wrap">
        {switches}
        <div className="page-head">
          <h1>All Android apps</h1>
          <p>
            The whole phone shelf on one page — every app linked to its
            official listing. Looking for PC software? It has a store of
            its own, one switch away.
          </p>
        </div>
        <section className="shelf" style={{ paddingTop: 22 }}>
          <CatalogBrowser entries={entries} categories={ANDROID_CATEGORIES} />
        </section>
      </div>
    );
  }

  if (type === "games") {
    const entries = pcGames.map((e, i) => ({ ...e, category: e.gameCategory, _idx: i }));
    return (
      <div className="wrap">
        {switches}
        <div className="page-head">
          <h1>All PC games</h1>
          <p>
            The whole games shelf on one page — genre by genre,
            free-to-play and paid side by side and labelled in plain
            sight. Every game links to its official store page; nothing
            is hosted here.
          </p>
        </div>
        <section className="shelf" style={{ paddingTop: 22 }}>
          <CatalogBrowser entries={entries} categories={PC_GAME_CATEGORIES} />
        </section>
      </div>
    );
  }

  const pcCategories = CATEGORIES.filter(
    (c) => !["android-apps", "pc-games", "android-games"].includes(c.slug)
  );
  const entries = pcSoftware.map((e, i) => ({ ...e, _idx: i }));
  return (
    <div className="wrap">
      {switches}
      <div className="page-head">
        <h1>All software</h1>
        <p>
          The whole PC store on one shelf — free and paid side by side
          and labelled in plain sight. Every download comes directly
          from the developer. Android apps live in their own store, one
          switch away.
        </p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        <CatalogBrowser entries={entries} categories={pcCategories} />
      </section>
    </div>
  );
}
