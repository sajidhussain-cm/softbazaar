import Link from "next/link";
import { socialMeta } from "../../../lib/site";

export const metadata = {
  title: "Free games — the official giveaway hubs",
  description:
    "Where the genuinely free games live: Epic's weekly giveaways, Steam's free-to-play library and GOG's DRM-free free games — every link straight to the official store. SoftBazaar never hosts games.",
  alternates: { canonical: "/free-games" },
  ...socialMeta("Free games — the official giveaway hubs | SoftBazaar", "Where the genuinely free games live: Epic's weekly giveaways, Steam's free-to-play library and GOG's DRM-free free games — every link straight to the official store. SoftBazaar never hosts games.", "/free-games"),
};

// ── Free games (expansion, 2026-12-04) ─────────────────────────────────
// Not a catalogue shelf: rotating giveaways go stale within a week, so
// this page links the three OFFICIAL hubs where free games permanently
// live, and explains how each one works. No game files are hosted,
// mirrored or linked around the stores — the stores are the source.
const HUBS = [
  {
    name: "Epic Games Store",
    kicker: "A free game every week",
    url: "https://store.epicgames.com/en-US/free-games",
    host: "store.epicgames.com",
    blurb:
      "Epic gives away at least one full game every week — claim it during its week and it stays in your library forever, free.",
  },
  {
    name: "Steam",
    kicker: "The free-to-play library",
    url: "https://store.steampowered.com/genre/Free%20to%20Play/",
    host: "store.steampowered.com",
    blurb:
      "Thousands of permanently free-to-play games, plus limited-time promotions where paid games become free to keep.",
  },
  {
    name: "GOG",
    kicker: "DRM-free free games",
    url: "https://www.gog.com/en/games?priceRange=0,0",
    host: "www.gog.com",
    blurb:
      "A standing shelf of free games — all DRM-free, downloadable and yours — plus time-limited giveaways on the front page.",
  },
];

export default function FreeGamesPage() {
  return (
    <div className="wrap">
      <p className="crumb" style={{ paddingTop: 22 }}>
        <Link href="/">Home</Link> › Free games
      </p>
      <div className="page-head">
        <h1>Free games, from the stores that give them away</h1>
        <p>
          Yes, genuinely free games exist — the big stores give them away
          every week to bring you into their libraries. SoftBazaar does
          not host games or link around the stores; these are the three
          official places where the free games live, and how each one
          works.
        </p>
      </div>

      <div className="guide-grid">
        {HUBS.map((h) => (
          <a
            key={h.name}
            className="guide-card"
            href={h.url}
            target="_blank"
            rel="noopener"
          >
            <span className="guide-kicker">{h.kicker}</span>
            <h2>{h.name}</h2>
            <p>{h.blurb}</p>
            <span className="guide-kicker" style={{ color: "var(--ink-faint)" }}>
              {h.host} ↗
            </span>
          </a>
        ))}
      </div>

      <div className="prose" style={{ maxWidth: 760, marginTop: 30 }}>
        <h2>How each hub works</h2>
        <h3>Epic Games Store — the weekly drop</h3>
        <p>
          Every Thursday, Epic replaces its free game (sometimes two)
          with the next one. Visit the free-games page, click the game,
          and check out at a price of zero before the week ends — from
          that moment it is in your Epic library permanently, yours to
          download and play whenever you like. You need a free Epic
          account and the Epic Games Launcher, which is on our{" "}
          <Link href="/category/gaming">Gaming shelf</Link>. Miss a week
          and that game is gone — the regulars set a Thursday reminder.
        </p>
        <h3>Steam — free-to-play, plus free-to-keep weekends</h3>
        <p>
          Steam&apos;s free-to-play section is a permanent library of
          thousands of games that cost nothing to start — some earn
          their money from optional extras, many are simply free.
          Separately, during big sales and publisher events, paid games
          are sometimes marked 100% off for a few days: add one to your
          account in that window and it stays yours after the price
          returns. Both kinds live behind a free Steam account, and the
          Steam client itself is on the{" "}
          <Link href="/category/gaming">Gaming shelf</Link> too.
        </p>
        <h3>GOG — free and DRM-free</h3>
        <p>
          GOG keeps a standing list of games priced at zero, and runs
          short giveaway campaigns on its front page a few times a year.
          Everything on GOG is DRM-free: claimed games can be downloaded
          as standalone installers and kept forever, no launcher or
          account check required to play them. The optional GOG Galaxy
          client — also on our{" "}
          <Link href="/category/gaming">Gaming shelf</Link> — keeps them
          organised if you want it to.
        </p>
        <h2>Looking for a specific game?</h2>
        <p>
          The famous names live in the games storefronts:{" "}
          <Link href="/games">PC games</Link> — Fortnite, GTA V, Minecraft,
          VALORANT and more, each from its official store — and{" "}
          <Link href="/android/games">Android games</Link> — PUBG Mobile,
          Free Fire MAX, Roblox and the rest, each from its official
          Google Play listing. Many of them are free to play every day of
          the year, not just on giveaway weeks.
        </p>
        <h2>The honest fine print</h2>
        <p>
          Free here means the stores&apos; own offers, on the stores&apos;
          own terms: a free account is required at each one, offers
          change without notice, and a game that is free this week may
          not be next week. That is exactly why this page links the hubs
          instead of individual games — the hubs are always current.
          And the rule for the whole store applies here too: if a site
          offers you a paid game as a free download outside these
          stores, it is not a bargain, it is piracy — leave it alone.
        </p>
      </div>
    </div>
  );
}
