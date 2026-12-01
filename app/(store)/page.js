import Link from "next/link";
import SoftwareCard, { LicenseBadge, DownloadArrow } from "../../components/SoftwareCard";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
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
      <div className="grid">
        {entries.map((e) => (
          <SoftwareCard key={e.slug} entry={e} />
        ))}
      </div>
    </section>
  );
}

// App-Store grammar in dir-08 dress: one wide glass row per title — icon
// bed, name, tagline, license pill, and the sky Download action at right.
function FeaturedRow({ entry }) {
  return (
    <div className="feat-row">
      <Link className="feat-main" href={`/software/${entry.slug}`}>
        <AppTile entry={entry} size="feat" />
        <span className="feat-text">
          <span className="feat-name">{entry.name}</span>
          <span className="feat-tag">{entry.tagline}</span>
        </span>
      </Link>
      <div className="feat-side">
        <LicenseBadge license={entry.license} />
        <a
          className="dl-btn"
          href={entry.downloadUrl}
          target="_blank"
          rel="noopener"
          aria-label={`Download ${entry.name} from the developer`}
        >
          <DownloadArrow /> Download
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

function PromiseBand({ siteName }) {
  return (
    <section className="promise">
      <div className="wrap promise-inner">
        <h2>Every download comes straight from the developer.</h2>
        <div className="promise-cols">
          <div>
            <h3>Official sources only</h3>
            <p>
              {siteName} never hosts or repacks installers. Each Download
              button goes to the developer&apos;s own servers — the same file
              you would get from their website.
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
            <h3>Genuinely free, checked by hand</h3>
            <p>
              Every title on the shelves is open source, freeware, or the
              official free version. If a title stops being free, it leaves
              the store.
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
      <section className="hero wrap">
        <p className="hero-eyebrow">The free software store for PC</p>
        <h1>
          Free software for your PC.{" "}
          <em>Straight from the developer.</em>
        </h1>
        <p className="hero-sub">
          Every title on {settings.siteName} is genuinely free — open
          source, freeware, or the official free version — and every
          download comes directly from the developer&apos;s own servers.
          No bundles, no repacked installers, no tricks.
        </p>
        <div className="hero-search">
          <SearchBox />
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <strong>{all.length}</strong>
            <span>free titles</span>
          </div>
          <div className="hero-stat">
            <strong>{CATEGORIES.length}</strong>
            <span>categories</span>
          </div>
          <div className="hero-stat">
            <strong>100%</strong>
            <span>official downloads</span>
          </div>
        </div>
      </section>

      {trending.length ? (
        <div className="wrap">
          <section className="wall-panel" aria-label="Trending software">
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

      {featured.length ? (
        <section className="shelf wrap">
          <div className="shelf-head">
            <h2>Featured</h2>
            <span className="count">{featured.length} titles</span>
          </div>
          <div className="feat-list">
            {featured.map((e) => (
              <FeaturedRow key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="wrap cat-band">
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

      {shelves.map((s, i) => (
        <div key={s.cat.slug}>
          <Shelf
            title={s.cat.name}
            entries={s.entries.slice(0, 8)}
            href={`/category/${s.cat.slug}`}
          />
          {i === 4 ? <PromiseBand siteName={settings.siteName} /> : null}
        </div>
      ))}
    </>
  );
}
