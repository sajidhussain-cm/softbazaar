import Link from "next/link";
import SoftwareCard, { LicenseBadge, DownloadArrow } from "../../components/SoftwareCard";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
import { CATEGORIES } from "../../lib/categories";
import { getActiveSoftware, getFeatured } from "../../lib/software";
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
  const counts = Object.fromEntries(
    CATEGORIES.map((c) => [c.slug, all.filter((s) => s.category === c.slug).length])
  );
  // Hero mosaic: the featured names first, then one face per remaining
  // shelf — real icons preferred, so the wall reads as the catalogue.
  const seen = new Set();
  const mosaic = [];
  for (const e of [...featured, ...all]) {
    if (seen.has(e.slug)) continue;
    seen.add(e.slug);
    mosaic.push(e);
    if (mosaic.length >= 20) break;
  }
  const shelves = CATEGORIES.map((c) => ({
    cat: c,
    entries: all.filter((s) => s.category === c.slug),
  })).filter((s) => s.entries.length);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hero-eyebrow">The free software store for PC</p>
            <h1>
              Free software for your PC.<br />
              <span className="tang">Straight from the developer.</span>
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
              <span><strong>{all.length}</strong> free titles</span>
              <span><strong>{CATEGORIES.length}</strong> categories</span>
              <span><strong>100%</strong> official downloads</span>
            </div>
          </div>
          <div className="mosaic" aria-hidden="true">
            <div className="mosaic-grid">
              {mosaic.map((e) => (
                <AppTile key={e.slug} entry={e} />
              ))}
            </div>
            <p className="mosaic-cap">
              Real icons, real software — {all.length} titles on the shelves.
            </p>
          </div>
        </div>
      </section>

      {featured.length ? (
        <section className="shelf wrap">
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
