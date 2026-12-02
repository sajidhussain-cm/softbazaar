import Link from "next/link";
import { LicenseBadge, DownloadArrow, downloadHref, downloadLabel, downloadTarget, downloadRel, isPaidLicense } from "../../components/SoftwareCard";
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

function Shelf({ title, entries, href }) {
  if (!entries.length) return null;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>{title}</h2>
        <span className="count">{entries.length} {entries.length === 1 ? "title" : "titles"}</span>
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
        <a
          className="dl-btn"
          href={downloadHref(entry)}
          target={downloadTarget(entry)}
          rel={downloadRel(entry)}
          aria-label={
            isPaidLicense(entry.license)
              ? `Get ${entry.name} from the official site`
              : `Download ${entry.name} from the developer`
          }
        >
          <DownloadArrow /> {downloadLabel(entry)}
        </a>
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

// The newest shelf: catalog order is addition order (new titles are
// appended — most recently the 22 paid names), so the last entries of
// the active list are the newest arrivals.
function NewlyAdded({ entries }) {
  if (!entries.length) return null;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>Newly added</h2>
        <span className="count">Fresh on the shelves</span>
      </div>
      <div className="grid">
        {entries.map((e) => (
          <SoftwareCard key={e.slug} entry={e} />
        ))}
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
  const newlyAdded = [...all].slice(-12).reverse();
  const shelves = CATEGORIES.map((c) => ({
    cat: c,
    entries: all.filter((s) => s.category === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <p className="hero-eyebrow">The software store for PC</p>
          <h1>
            Software for your PC.<br />
            <span className="tang">Straight from the developer.</span>
          </h1>
          <p className="hero-sub">
            The best free software — open source, freeware and official free
            versions — shelved next to the big paid names, every title
            clearly labelled. Every download comes directly from the
            developer&apos;s own servers. No bundles, no repacked
            installers, no tricks.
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

      <div id="top-shelves">
        {shelves.map((s) => (
          <Shelf
            key={s.cat.slug}
            title={s.cat.name}
            entries={s.entries.slice(0, 8)}
            href={`/category/${s.cat.slug}`}
          />
        ))}
      </div>

      <NewlyAdded entries={newlyAdded} />

      <ContactBand />

      <NewsletterStrip />

      <PromiseBand siteName={settings.siteName} />
    </>
  );
}
