import Link from "next/link";
import { socialMeta } from "../../../lib/site";
import SearchBox from "../../../components/SearchBox";
import CardGrid from "../../../components/CardGrid";
import PlatformSwitch from "../../../components/PlatformSwitch";
import TypeSwitch from "../../../components/TypeSwitch";
import AdSlot from "../../../components/AdSlot";
import ContactBand from "../../../components/ContactBand";
import { PC_GAME_CATEGORIES, isPcGame } from "../../../lib/game-categories";
import { getActiveSoftware } from "../../../lib/software";
import { getSettings } from "../../../lib/settings";

export const metadata = {
  title: "PC games — the famous titles, from their official stores",
  description:
    "The PC games everyone is looking for — Fortnite, GTA V, Minecraft, VALORANT, Counter-Strike 2 and more — each linked to its official store page on Steam, Epic, Riot or the publisher's own site. SoftBazaar never hosts game files.",
  alternates: { canonical: "/games" },
  ...socialMeta("PC games — the famous titles, from their official stores | SoftBazaar", "The PC games everyone is looking for — Fortnite, GTA V, Minecraft, VALORANT, Counter-Strike 2 and more — each linked to its official store page on Steam, Epic, Riot or the publisher's own site. SoftBazaar never hosts game files.", "/games"),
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

// The PC games storefront (games sections, 2026-12-04): famous games are
// the titles people search for most, so they get a front door of their
// own beside the software store — same honesty rules: every game links
// to its official store (Steam, Epic, Riot, the publisher's own site);
// no game files are hosted, mirrored or "cracked" here, ever.
export default async function PcGamesPage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  const games = all.filter(isPcGame);
  const shelves = PC_GAME_CATEGORIES.map((c) => ({
    cat: c,
    entries: games.filter((s) => s.gameCategory === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <PlatformSwitch active="pc" />
          <p className="hero-eyebrow">PC games, from the source</p>
          <h1>
            The games everyone<br />
            <span className="tang">is looking for.</span>
          </h1>
          <p className="hero-sub">
            Fortnite, GTA V, Minecraft, VALORANT and the rest of the famous
            names — every one linked to its official store page on Steam,
            Epic, Riot or the publisher&apos;s own site. {settings.siteName}{" "}
            never hosts game files, so the download you get is the real,
            safe, up-to-date game. One honest warning: beware fake
            &ldquo;GTA VI download&rdquo; sites — the PC version has not been
            released; those files are malware.
          </p>
          <div className="hero-search">
            <SearchBox />
          </div>
          {/* Type switch directly under the search bar; the counts
              line that sat here is gone (owner, 2026-12-04). */}
          <div><TypeSwitch active="games" softwareHref="/" gamesHref="/games" /></div>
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
            href={`/games/category/${s.cat.slug}`}
          />
        ))}
      </div>

      <section className="shelf wrap">
        <div className="shelf-head">
          <h2>Keep exploring</h2>
        </div>
        <div className="guide-grid">
          <Link className="guide-card" href="/android/games">
            <span className="guide-kicker">On your phone</span>
            <h2>Android games</h2>
            <p>PUBG Mobile, Free Fire MAX, Roblox and more — official Google Play listings only.</p>
          </Link>
          <Link className="guide-card" href="/free-games">
            <span className="guide-kicker">This week</span>
            <h2>Free games &amp; giveaways</h2>
            <p>Epic&apos;s weekly free games, Steam&apos;s free-to-play library and GOG&apos;s free shelf.</p>
          </Link>
          <Link className="guide-card" href="/">
            <span className="guide-kicker">Back to software</span>
            <h2>PC software</h2>
            <p>The software store: editors, browsers, security and more, all from official sources.</p>
          </Link>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
