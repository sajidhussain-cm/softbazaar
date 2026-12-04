import Link from "next/link";
import { socialMeta } from "../../../lib/site";
import SearchBox from "../../../components/SearchBox";
import CardGrid from "../../../components/CardGrid";
import PlatformSwitch from "../../../components/PlatformSwitch";
import TypeSwitch from "../../../components/TypeSwitch";
import TrendingTape from "../../../components/TrendingTape";
import AdSlot from "../../../components/AdSlot";
import ContactBand from "../../../components/ContactBand";
import { androidCategoriesInShelfOrder, isAndroidEntry, isPcEntry } from "../../../lib/android-categories";
import { isAndroidGame, isGameEntry } from "../../../lib/game-categories";
import { getActiveSoftware, getTrendingAndroid } from "../../../lib/software";
import { getSettings } from "../../../lib/settings";

export const metadata = {
  title: "Android apps — the phone storefront",
  description:
    "Android apps on SoftBazaar, in their own storefront: famous names from Google Play and open-source picks from F-Droid, every one linked to its official listing. Nothing is hosted or mirrored here.",
  alternates: { canonical: "/android" },
  ...socialMeta("Android apps — the phone storefront | SoftBazaar", "Android apps on SoftBazaar, in their own storefront: famous names from Google Play and open-source picks from F-Droid, every one linked to its official listing. Nothing is hosted or mirrored here.", "/android"),
};

function Shelf({ title, entries, href, total }) {
  if (!entries.length) return null;
  const n = typeof total === "number" ? total : entries.length;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>{title}</h2>
        <span className="count">{n} {n === 1 ? "app" : "apps"}</span>
        {href ? <Link href={href}>See all →</Link> : null}
      </div>
      <CardGrid entries={entries} />
    </section>
  );
}

// The Android storefront (platform split, 2026-12-04): the phone apps
// get a front door of their own — their own hero, their own shelves,
// their own categories — instead of being mixed into the PC store.
// Every app here links to its official listing (Google Play, F-Droid
// or the maker's own page); nothing is hosted or mirrored here.
export default async function AndroidPage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  const trending = await getTrendingAndroid(5);
  const apps = all.filter(isAndroidEntry);
  const androidGames = all.filter(isAndroidGame);
  const topGames = [
    "pubg-mobile", "mobile-legends-bang-bang", "honor-of-kings", "free-fire-max",
    "call-of-duty-mobile", "roblox-android", "minecraft-android", "brawl-stars",
  ].map((slug) => androidGames.find((g) => g.slug === slug)).filter(Boolean);
  // Famous-first display order (owner, 2026-12-04) — the same
  // sequence the chip rail shows on this storefront.
  const shelves = androidCategoriesInShelfOrder().map((c) => ({
    cat: c,
    entries: apps.filter((s) => s.androidCategory === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <PlatformSwitch active="android" />
          <p className="hero-eyebrow">The app store for Android</p>
          <h1>
            Apps for your phone.<br />
            <span className="tang">Straight from the source.</span>
          </h1>
          <p className="hero-sub">
            The apps your phone deserves — famous names from Google Play
            and open-source picks from F-Droid, every one linked to its
            official listing and honestly labelled. {settings.siteName}{" "}
            never hosts or mirrors app files; the listing you land on is
            the maker&apos;s own.
          </p>
          <div className="hero-search">
            <SearchBox />
          </div>
          {/* Type switch directly under the search bar; the counts
              line that sat here is gone (owner, 2026-12-04). */}
          <div><TypeSwitch active="software" softwareLabel="Apps" softwareHref="/android" gamesHref="/android/games" /></div>
        </div>

        {trending.length ? (
          <TrendingTape
            entries={trending}
            siteName={settings.siteName}
            label="Trending Android apps"
          />
        ) : null}
      </section>

      <div className="wrap">
        <AdSlot variant="leaderboard" />
      </div>

      <div id="top-shelves">
        {shelves.map((s) => (
          <Shelf
            key={s.cat.slug}
            title={s.cat.name}
            entries={s.entries.slice(0, 8)}
            total={s.entries.length}
            href={`/android/category/${s.cat.slug}`}
          />
        ))}
      </div>

      {topGames.length ? (
        <section className="shelf wrap">
          <div className="shelf-head">
            <h2>Top Android Games</h2>
            <span className="count">{androidGames.length} games</span>
            <Link href="/android/games">See all →</Link>
          </div>
          <CardGrid entries={topGames} />
        </section>
      ) : null}

      <ContactBand />
    </>
  );
}
