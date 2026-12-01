import Link from "next/link";
import SoftwareCard from "../../components/SoftwareCard";
import SearchBox from "../../components/SearchBox";
import AppTile from "../../components/AppTile";
import { CATEGORIES } from "../../lib/categories";
import { getActiveSoftware, getFeatured } from "../../lib/software";
import { getSettings } from "../../lib/settings";

export const metadata = { alternates: { canonical: "/" } };

function Shelf({ title, entries, href, featured = false }) {
  if (!entries.length) return null;
  return (
    <section className="shelf wrap">
      <div className="shelf-head">
        <h2>{title}</h2>
        <span className="count">{entries.length} {entries.length === 1 ? "title" : "titles"}</span>
        {href ? <Link href={href}>See all</Link> : null}
      </div>
      <div className={`grid${featured ? " featured" : ""}`}>
        {entries.map((e) => (
          <SoftwareCard key={e.slug} entry={e} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const settings = await getSettings();
  const all = await getActiveSoftware();
  const featured = await getFeatured();
  const heroTiles = featured.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <h1>
            Free software for your PC.<br />
            <span className="tang">Straight from the developer.</span>
          </h1>
          <p>
            Every title on {settings.siteName} is genuinely free — open source,
            freeware, or the official free version — and every download comes
            directly from the developer&apos;s own servers. No bundles, no
            repacked installers, no tricks.
          </p>
          <div className="header-search" style={{ maxWidth: 560, marginBottom: 22 }}>
            <SearchBox />
          </div>
          <div className="hero-stats">
            <span><strong>{all.length}</strong> free titles</span>
            <span><strong>{CATEGORIES.length}</strong> categories</span>
            <span><strong>100%</strong> official downloads</span>
          </div>
          {heroTiles.length ? (
            <div className="hero-tiles" aria-hidden="true">
              {heroTiles.map((e) => (
                <AppTile key={e.slug} entry={e} size="lg" />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <Shelf title="Featured" entries={featured} featured />

      {CATEGORIES.map((c) => {
        const entries = all.filter((s) => s.category === c.slug);
        return (
          <Shelf
            key={c.slug}
            title={c.name}
            entries={entries.slice(0, 8)}
            href={entries.length ? `/category/${c.slug}` : null}
          />
        );
      })}
    </>
  );
}
