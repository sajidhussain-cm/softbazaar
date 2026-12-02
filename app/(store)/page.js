import Link from "next/link";
import { LicenseBadge, DownloadArrow, downloadHref, downloadLabel, isPaidLicense } from "../../components/SoftwareCard";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
import CardGrid from "../../components/CardGrid";
import AdSlot from "../../components/AdSlot";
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

// App-Store grammar: one wide row per title — big icon, name, tagline,
// developer, and the single pill action at the right edge.
function FeaturedRow({ entry }) {
  return (
    <div className="feat-row">
      <Link className="feat-main" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} size="feat" />
        <span className="feat-text">
          <span className="feat-name">{entry.name}</span>
          <span className="feat-tag">{entry.tagline}</span>
          <span className="feat-dev">{entry.developer}</span>
        </span>
      </Link>
      <div className="feat-side">
        <LicenseBadge license={entry.license} />
        <a
          className="dl-btn"
          href={downloadHref(entry)}
          target="_blank"
          rel="noopener"
          aria-label={
            isPaidLicense(entry.license)
              ? `Get ${entry.name} from the official site`
              : `Download ${entry.name} from the developer`
          }
        >
          <DownloadArrow /> {downloadLabel(entry)}
        </a>
      </div>
    </div>
  );
}

// One tile of the trending queue. The set is rendered twice for the
// seamless loop; the second pass is hidden from assistive tech and out
// of the tab order — it is pure motion dressing.
function WallTile({ entry, dup = false }) {
  return (
    <Link
      className="mq-tile"
      href={`/software/${entry.slug}`}
      title={entry.name}
      aria-label={dup ? undefined : entry.name}
      aria-hidden={dup || undefined}
      tabIndex={dup ? -1 : undefined}
    >
      <AppTile entry={entry} />
      <span className="tile-name" aria-hidden="true">{entry.name}</span>
    </Link>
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

export default async function HomePage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  const featured = await getFeatured();
  const trending = await getTrending();
  const counts = Object.fromEntries(
    CATEGORIES.map((c) => [c.slug, all.filter((s) => s.category === c.slug).length])
  );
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
          <div className="wrap">
            <section className="trend-strip" aria-label="Trending software">
              <div className="wall-head">
                <span className="wall-title">
                  <i className="dot" aria-hidden="true" />
                  Trending on {settings.siteName}
                </span>
                <span className="wall-note">Updated weekly</span>
              </div>
              <div className="marquee">
                <div className="marquee-track">
                  {trending.map((e) => (
                    <WallTile key={e.slug} entry={e} />
                  ))}
                  {trending.map((e) => (
                    <WallTile key={`dup-${e.slug}`} entry={e} dup />
                  ))}
                </div>
              </div>
              <p className="wall-foot">
                Every icon is a door — tap one to open the title and download it.
              </p>
            </section>
          </div>
        ) : null}
      </section>

      <div className="wrap">
        <AdSlot variant="leaderboard" />
      </div>

      {featured.length ? (
        <section className="shelf wrap" id="featured">
          <div className="shelf-head">
            <h2>Featured</h2>
            <span className="count">{featured.length} titles</span>
          </div>
          <div className="feat-panel">
            {featured.map((e) => (
              <FeaturedRow key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="wrap cat-band" id="categories">
        <div className="shelf-head">
          <h2>Browse the shelves</h2>
          <span className="count">{CATEGORIES.length} categories</span>
        </div>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} className="cat-tile" href={`/category/${c.slug}`}>
              <span className="cat-name">{c.name}</span>
              <span className="cat-meta">
                {counts[c.slug]} {counts[c.slug] === 1 ? "title" : "titles"}
                <span className="cat-arrow" aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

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

      <PromiseBand siteName={settings.siteName} />
    </>
  );
}
