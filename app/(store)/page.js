import Link from "next/link";
import { LicenseBadge, entryButtonProps, isPaidLicense } from "../../components/SoftwareCard";
import DownloadButton from "../../components/DownloadButton";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
import CardGrid from "../../components/CardGrid";
import PickRail from "../../components/PickRail";
import AdSlot from "../../components/AdSlot";
import ContactBand from "../../components/ContactBand";
import NewsletterForm from "../../components/NewsletterForm";
import SoftwareCard from "../../components/SoftwareCard";
import { CATEGORIES } from "../../lib/categories";
import { getActiveSoftware, getFeatured, getTrending } from "../../lib/software";
import { getSettings } from "../../lib/settings";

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
      <div className="pick-bottom">
        <LicenseBadge license={entry.license} />
        {entry.price ? <span className="card-price">{entry.price}</span> : null}
        <DownloadButton {...entryButtonProps(entry)} />
      </div>
    </article>
  );
}

// One tick of the trending tape (owner pick T5 "Ticker Tape",
// 2026-12-02): a small tile with the app's name printed beside it,
// followed by a tangerine dot separator. The set is rendered twice for
// the seamless loop; the second pass is hidden from assistive tech and
// out of the tab order — it is pure motion dressing.
function TapeTick({ entry, dup = false }) {
  return (
    <>
      <Link
        className="tick"
        href={`/software/${entry.slug}`}
        title={entry.name}
        aria-label={dup ? undefined : entry.name}
        aria-hidden={dup || undefined}
        tabIndex={dup ? -1 : undefined}
      >
        <AppTile entry={entry} size="sm" />
        <span className="tick-name">{entry.name}</span>
      </Link>
      <span className="tick-dot" aria-hidden="true">
        •
      </span>
    </>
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

// The newest shelf (retest #12): ordered by the date each title
// entered the catalog (the `added` field — catalog order breaks ties,
// newest appends last), every card badged "Added <date>". The newest
// batch on the shelves right now is the paid expansion, so an honest
// mix is enforced: if the latest dozen would be nearly all paid, the
// newest FREE arrivals take some of the slots, so the shelf shows
// what is fresh across the whole store, not one batch.
function addedLabel(entry) {
  if (!entry.added) return null;
  const d = new Date(`${entry.added}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return `Added ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

function pickNewlyAdded(all, count = 12) {
  const byNewest = all
    .map((e, i) => ({ e, i }))
    .sort((x, y) =>
      String(y.e.added || "").localeCompare(String(x.e.added || "")) || y.i - x.i
    )
    .map(({ e }) => e);
  const picked = byNewest.slice(0, count);
  const freeIn = picked.filter((e) => !isPaidLicense(e.license)).length;
  if (freeIn < 4) {
    const pickedSlugs = new Set(picked.map((e) => e.slug));
    const newestFree = byNewest.filter(
      (e) => !isPaidLicense(e.license) && !pickedSlugs.has(e.slug)
    );
    let need = 4 - freeIn;
    for (let i = picked.length - 1; i >= 0 && need > 0; i--) {
      if (isPaidLicense(picked[i].license)) {
        picked[i] = newestFree.shift();
        need--;
      }
    }
  }
  return picked;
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

// The Android spotlight (expansion, 2026-12-04): the store grew a
// phone shelf, and the homepage says so right under the Featured
// rail — a hand-picked eight from the Android category, with the
// shelf's true total on the label like every other shelf.
const ANDROID_SPOTLIGHT = [
  "whatsapp-android",
  "telegram-android",
  "firefox-android",
  "spotify-android",
  "vlc-android",
  "capcut-android",
  "signal-android",
  "newpipe-android",
];

// The beyond-the-PC band (expansion, 2026-12-04): three doors into
// the parts of the store that are not PC downloads at all — the
// extension shelf, the web tools that install nothing, and the
// free-games hubs page. Sits with the shelves; the promise band
// still closes the page.
function ExploreBand() {
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>Beyond the PC</h2>
        <span className="count">More corners of the store</span>
      </div>
      <div className="guide-grid">
        <Link className="guide-card" href="/category/browser-extensions">
          <span className="guide-kicker">Add-ons</span>
          <h2>Browser extensions</h2>
          <p>
            Blockers, password vaults and little superpowers for Chrome
            and Firefox — each from its official store page.
          </p>
        </Link>
        <Link className="guide-card" href="/category/web-tools">
          <span className="guide-kicker">Nothing to install</span>
          <h2>Web tools</h2>
          <p>
            Photo editors, PDF tools and testers that run entirely in
            your browser. Open the page — the tool is already there.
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
  const featured = await getFeatured();
  const trending = await getTrending();
  const newlyAdded = pickNewlyAdded(all);
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  const androidAll = all.filter((s) => s.category === "android-apps");
  const androidPicks = ANDROID_SPOTLIGHT.map((slug) => bySlug.get(slug)).filter(Boolean);
  const shelves = CATEGORIES.map((c) => ({
    cat: c,
    entries: all.filter((s) => s.category === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <p className="hero-eyebrow">The software store for PC &amp; Android</p>
          <h1>
            Software for your PC and phone.<br />
            <span className="tang">Straight from the developer.</span>
          </h1>
          <p className="hero-sub">
            The best free software — open source, freeware and official free
            versions — shelved next to the big paid names, every title
            clearly labelled. Now with Android apps, browser extensions
            and web tools too, each linked to its official home. Every
            download comes directly from the developer&apos;s own
            servers. No bundles, no repacked installers, no tricks.
          </p>
          <div className="hero-search">
            <SearchBox />
          </div>
          <div className="hero-stats">
            <span><strong>{all.length}</strong> titles — free &amp; paid</span>
            <span><strong>{CATEGORIES.length}</strong> categories</span>
            <span><strong>100%</strong> official downloads</span>
          </div>
        </div>

        {trending.length ? (
          <div className="tape-zone">
            <div className="wrap">
              <div className="tape-label">
                <span className="wall-title">
                  <i className="dot" aria-hidden="true" />
                  Trending on {settings.siteName}
                </span>
                <span className="wall-note">Updated weekly</span>
              </div>
            </div>
            <section className="tape-strip" aria-label="Trending software">
              <div className="wrap">
                <div className="tape-marquee">
                  <div className="tape-track">
                    {trending.map((e) => (
                      <TapeTick key={e.slug} entry={e} />
                    ))}
                    {trending.map((e) => (
                      <TapeTick key={`dup-${e.slug}`} entry={e} dup />
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : null}
      </section>

      <div className="wrap">
        <AdSlot variant="leaderboard" />
      </div>

      {featured.length ? (
        <PickRail count={featured.length}>
          {featured.map((e) => (
            <PickCard key={e.slug} entry={e} />
          ))}
        </PickRail>
      ) : null}

      {androidPicks.length ? (
        <Shelf
          title="Now on Android too"
          entries={androidPicks}
          total={androidAll.length}
          href="/category/android-apps"
        />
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

      <NewlyAdded entries={newlyAdded} />

      <ExploreBand />

      <ContactBand />

      <NewsletterStrip />

      <PromiseBand siteName={settings.siteName} />
    </>
  );
}
