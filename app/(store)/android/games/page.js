import Link from "next/link";
import { socialMeta } from "../../../../lib/site";
import SearchBox from "../../../../components/SearchBox";
import CardGrid from "../../../../components/CardGrid";
import PlatformSwitch from "../../../../components/PlatformSwitch";
import TypeSwitch from "../../../../components/TypeSwitch";
import AdSlot from "../../../../components/AdSlot";
import ContactBand from "../../../../components/ContactBand";
import { ANDROID_GAME_CATEGORIES, isAndroidGame } from "../../../../lib/game-categories";
import { getActiveSoftware } from "../../../../lib/software";
import { getSettings } from "../../../../lib/settings";

export const metadata = {
  title: "Android games — the famous titles, from Google Play",
  description:
    "The Android games everyone is looking for — PUBG Mobile, Free Fire MAX, Roblox, Call of Duty: Mobile and more — each linked to its official Google Play listing. SoftBazaar never hosts APKs or game files.",
  alternates: { canonical: "/android/games" },
  ...socialMeta("Android games — the famous titles, from Google Play | SoftBazaar", "The Android games everyone is looking for — PUBG Mobile, Free Fire MAX, Roblox, Call of Duty: Mobile and more — each linked to its official Google Play listing. SoftBazaar never hosts APKs or game files.", "/android/games"),
};

function Shelf({ title, entries, href, total }) {
  if (!entries.length) return null;
  const n = typeof total === "number" ? total : entries.length;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>{title}</h2>
        <span className="count">{n} {n === 1 ? "game" : "games"}</span>
        {href ? <Link href={href}>See all →</Link> : null}
      </div>
      <CardGrid entries={entries} />
    </section>
  );
}

// The Android games storefront (games sections, 2026-12-04): the mirror
// of /games for phones. Every game links to its official Google Play
// listing — no APKs are hosted or mirrored here, ever; unofficial APK
// sites are one of the biggest malware sources on Android.
export default async function AndroidGamesPage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  const games = all.filter(isAndroidGame);
  const shelves = ANDROID_GAME_CATEGORIES.map((c) => ({
    cat: c,
    entries: games.filter((s) => s.gameCategory === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <PlatformSwitch active="android" />
          <p className="hero-eyebrow">Android games, from the source</p>
          <h1>
            Games for your phone.<br />
            <span className="tang">Straight from Google Play.</span>
          </h1>
          <p className="hero-sub">
            PUBG Mobile, Free Fire MAX, Roblox, Minecraft and the rest of
            the famous names — every one linked to its official Google
            Play listing. {settings.siteName} never hosts APK files: the
            &ldquo;free APK&rdquo; sites are one of the biggest malware
            traps on Android, and the Play listing is always the real,
            up-to-date game.
          </p>
          <div className="hero-search">
            <SearchBox />
          </div>
          {/* Type switch directly under the search bar; the counts
              line that sat here is gone (owner, 2026-12-04). */}
          <div><TypeSwitch active="games" softwareLabel="Apps" softwareHref="/android" gamesHref="/android/games" /></div>
        </div>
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
            href={`/android/games/category/${s.cat.slug}`}
          />
        ))}
      </div>

      <section className="shelf wrap">
        <div className="shelf-head">
          <h2>Keep exploring</h2>
        </div>
        <div className="guide-grid">
          <Link className="guide-card" href="/games">
            <span className="guide-kicker">On the big screen</span>
            <h2>PC games</h2>
            <p>Fortnite, GTA V, VALORANT and more — from Steam, Epic and the publishers&apos; own stores.</p>
          </Link>
          <Link className="guide-card" href="/free-games">
            <span className="guide-kicker">This week</span>
            <h2>Free games &amp; giveaways</h2>
            <p>Epic&apos;s weekly free games, Steam&apos;s free-to-play library and GOG&apos;s free shelf.</p>
          </Link>
          <Link className="guide-card" href="/android">
            <span className="guide-kicker">Back to apps</span>
            <h2>Android apps</h2>
            <p>The app storefront: famous names and open-source picks, each from its official listing.</p>
          </Link>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
