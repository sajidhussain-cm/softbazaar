import Link from "next/link";
import { EntryStats, LicenseBadge, NewBadge, entryButtonProps } from "../../components/SoftwareCard";
import DownloadButton from "../../components/DownloadButton";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
import CardGrid from "../../components/CardGrid";
import PickRail from "../../components/PickRail";
import PlatformSwitch from "../../components/PlatformSwitch";
import TypeSwitch from "../../components/TypeSwitch";
import TrendingTape from "../../components/TrendingTape";
import HeroVideo from "../../components/HeroVideo";
import HeroSub from "../../components/HeroSub";
import AdSlot from "../../components/AdSlot";
import ContactBand from "../../components/ContactBand";
import NewsletterForm from "../../components/NewsletterForm";
import SoftwareCard from "../../components/SoftwareCard";
import { pcCategoriesInShelfOrder } from "../../lib/categories";
import { isAndroidEntry, isPcEntry } from "../../lib/android-categories";
import { isGameEntry, isPcGame } from "../../lib/game-categories";
import { getActiveSoftware, getFeatured, getTrending, pickNewlyAdded } from "../../lib/software";
import { getSettings } from "../../lib/settings";
import { DEALS } from "../../lib/deals";

export const metadata = { alternates: { canonical: "/" } };

function Shelf({ title, entries, href, total }) {
  if (!entries.length) return null;
  // The count is the CATEGORY TOTAL, never the number of cards on
  // show (retest N3: shelves labelled "8 titles" over 12-title shelves).
  const n = typeof total === "number" ? total : entries.length;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>{title}</h2>
        <span className="count">{n} {n === 1 ? "title" : "titles"}</span>
        {href ? <Link href={href}>See all →</Link> : null}
      </div>
      <CardGrid entries={entries} />
    </section>
  );
}

// One card of the Featured pick rail (owner pick F2, 2026-12-02): a
// rich vertical card — icon, name, tagline, licence badge and the
// gateway action — rendered on the server and laid into the rail by
// components/PickRail.js, which owns the arrows and drag scrolling.
function PickCard({ entry }) {
  return (
    <article className="pick">
      <Link className="pick-top" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} size="md" />
        <span>
          <span className="pick-name">{entry.name}</span>
          <span className="pick-tag">{entry.tagline}</span>
        </span>
      </Link>
      <EntryStats entry={entry} />
      <div className="pick-bottom">
        <LicenseBadge license={entry.license} />
        {entry.isNew ? <NewBadge /> : null}
        {entry.price ? <span className="card-price">{entry.price}</span> : null}
        <DownloadButton {...entryButtonProps(entry)} />
      </div>
    </article>
  );
}

// The trust band closes the page (owner decision, 2026-12-02): every
// shelf comes first, so no visitor mistakes the band for the end of the
// catalogue — it is the last word before the footer.
function PromiseBand({ siteName }) {
  return (
    <section className="promise">
      <div className="wrap promise-inner">
        <h2>Every download comes straight from the developer.</h2>
        <div className="promise-cols">
          <div>
            <h3>Official sources only</h3>
            <p>
              {siteName} never hosts, repackages or bundles files. Every
              Download button brings you the developer&apos;s own file,
              straight from their servers and untouched — exactly as
              safe as downloading from the developer&apos;s own website.
            </p>
          </div>
          <div>
            <h3>Always the latest safe version</h3>
            <p>
              Because the file comes from the source, it is always the
              current release — no stale copies, no bundled extras riding
              along.
            </p>
          </div>
          <div>
            <h3>Honestly labelled, checked by hand</h3>
            <p>
              Free titles are open source, freeware, or the official free
              version; paid titles are marked Paid in plain sight, with a
              free trial noted where the maker offers one. Nothing wears a
              free badge it has not earned.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// The newest shelf (retest #12): the set comes from pickNewlyAdded in
// lib/software.js — the same set whose members carry the NEW badge on
// every card — and every card here is also badged "Added <date>".
function addedLabel(entry) {
  if (!entry.added) return null;
  const d = new Date(`${entry.added}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return `Added ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

function NewlyAdded({ entries }) {
  if (!entries.length) return null;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>Newly added</h2>
        <span className="count">Fresh on the shelves — free &amp; paid</span>
      </div>
      <div className="grid">
        {entries.map((e) => (
          <SoftwareCard key={e.slug} entry={e} addedLabel={addedLabel(e)} />
        ))}
      </div>
    </section>
  );
}

// The beyond-the-PC band: three doors out of the PC shelves — the
// Android storefront (its own front door since the platform split,
// 2026-12-04), the extension shelf, and the free-games hubs page.
// Sits with the shelves; the promise band still closes the page.
function ExploreBand() {
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>Beyond the PC</h2>
        <span className="count">More corners of the store</span>
      </div>
      <div className="guide-grid">
        <Link className="guide-card" href="/games">
          <span className="guide-kicker">Play</span>
          <h2>PC games</h2>
          <p>
            Fortnite, GTA V, Minecraft and the rest of the famous names —
            in their own storefront, each linked to its official store.
          </p>
        </Link>
        <Link className="guide-card" href="/android">
          <span className="guide-kicker">For your phone</span>
          <h2>Android apps</h2>
          <p>
            The apps your phone deserves live in their own storefront —
            famous names and open-source picks, each from its official
            listing.
          </p>
        </Link>
        <Link className="guide-card" href="/category/browser-extensions">
          <span className="guide-kicker">Add-ons</span>
          <h2>Browser extensions</h2>
          <p>
            Blockers, password vaults and little superpowers for Chrome
            and Firefox — each from its official store page.
          </p>
        </Link>
        <Link className="guide-card" href="/free-games">
          <span className="guide-kicker">Free to keep</span>
          <h2>Free games</h2>
          <p>
            Epic gives a game away every week; Steam and GOG keep whole
            shelves at zero. Here is where, and how each one works.
          </p>
        </Link>
      </div>
    </section>
  );
}

// The newsletter strip: one honest line about the letter and the
// signup form. The list is the asset — addresses are stored for the
// owner; no mail is sent by the site itself.
function NewsletterStrip() {
  return (
    <section className="nl-strip wrap" aria-label="Newsletter signup">
      <div className="nl-inner">
        <div>
          <h2>The weekly shelf letter</h2>
          <p>
            One short email a week: the best new titles shelved here, and
            nothing else. No spam, no selling your address — leave any
            time with one click in the letter itself.
          </p>
        </div>
        <NewsletterForm source="strip" />
      </div>
    </section>
  );
}

export default async function HomePage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  // The homepage is the PC storefront (platform split, 2026-12-04):
  // every shelf, rail and count below is PC-only. Android apps live
  // behind the platform switch, in their own storefront at /android.
  // Games sections (2026-12-04): the homepage stays the SOFTWARE store —
  // games are filtered out of every shelf and count here and live behind
  // the type switch, with one curated shelf below pointing at /games.
  const pc = all.filter((e) => isPcEntry(e) && !isGameEntry(e));
  const pcGames = all.filter(isPcGame);
  const topGames = [
    "fortnite", "grand-theft-auto-v", "minecraft", "the-witcher-3-wild-hunt",
    "counter-strike-2", "valorant", "halo-infinite", "elden-ring",
  ].map((slug) => pcGames.find((g) => g.slug === slug)).filter(Boolean);
  // Shelf order is the famous-first display order (owner, 2026-12-04):
  // the shelves a visitor scrolls through open with Video Editing and
  // Development, and Browsers — the shelf everyone already has — sits
  // down the page with the chip rail in the same sequence.
  const pcCategories = pcCategoriesInShelfOrder();
  const featured = (await getFeatured()).filter((e) => isPcEntry(e) && !isGameEntry(e));
  const trending = (await getTrending()).filter((e) => isPcEntry(e) && !isGameEntry(e));
  const newlyAdded = pickNewlyAdded(pc);
  const shelves = pcCategories.map((c) => ({
    cat: c,
    entries: pc.filter((s) => s.category === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        {/* The promo video lives only in this hero's top band and
            fades into the Sky wash below the headline (owner,
            2026-12-04). Removing this line (and the .hero-video CSS)
            restores the plain-gradient hero exactly. */}
        <HeroVideo />
        <div className="wrap hero-inner">
          <PlatformSwitch active="pc" />
          <p className="hero-eyebrow">{all.length} titles · Official developer links only</p>
          <h1>
            Software for your PC.<br />
            <span className="tang">Straight from the developer.</span>
          </h1>
          <HeroSub>
            For PC users who want clean downloads: free and paid software,
            clearly labelled, with every file coming from the
            developer&apos;s own servers — no bundles, no repacked installers.
          </HeroSub>
          <div className="hero-search">
            <SearchBox />
          </div>
          {/* The type switch sits directly under the search bar, in the
              spot the counts line used to occupy (owner, 2026-12-04:
              the counts line goes, the switch moves down here). */}
          <ul className="hero-trust">
            <li>{all.length} titles in the directory</li>
            <li>Official links only — nothing hosted here</li>
            <li>Free and paid, labelled in plain sight</li>
          </ul>
          <div><TypeSwitch active="software" softwareHref="/" gamesHref="/games" /></div>
        </div>

        {trending.length ? (
          <TrendingTape
            entries={trending}
            siteName={settings.siteName}
            label="Trending software"
          />
        ) : null}
      </section>

      <div className="wrap">
        <AdSlot variant="leaderboard" />
      </div>

      {/* The deals strip: today's verified free-to-keep offers, with
          their end dates, straight under the hero (2026-12-04). The
          full dated list lives at /deals. */}
      {DEALS.length ? (
        <div className="wrap">
          <Link className="deals-strip" href="/deals">
            <span className="ds-kicker">Free deals</span>
            <span className="ds-title">
              {DEALS[0].title} — normally {DEALS[0].normalPrice}, free now
            </span>
            <span className="ds-ends">{DEALS[0].endsLabel}</span>
            {DEALS.length > 1 ? (
              <span className="ds-more">+ {DEALS.length - 1} more live deal{DEALS.length > 2 ? "s" : ""} →</span>
            ) : (
              <span className="ds-more">See the deal →</span>
            )}
          </Link>
        </div>
      ) : null}

      {featured.length ? (
        <PickRail count={featured.length}>
          {featured.map((e) => (
            <PickCard key={e.slug} entry={e} />
          ))}
        </PickRail>
      ) : null}

      <div id="top-shelves">
        {shelves.map((s) => (
          <Shelf
            key={s.cat.slug}
            title={s.cat.name}
            entries={s.entries.slice(0, 8)}
            total={s.entries.length}
            href={`/category/${s.cat.slug}`}
          />
        ))}
      </div>

      {topGames.length ? (
        <Shelf
          title="Top PC Games"
          entries={topGames}
          total={pcGames.length}
          href="/games"
        />
      ) : null}

      <NewlyAdded entries={newlyAdded} />

      <ExploreBand />

      <ContactBand />

      <NewsletterStrip />

      <PromiseBand siteName={settings.siteName} />
    </>
  );
}
