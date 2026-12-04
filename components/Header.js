import Link from "next/link";

// Store header: brand, section links, and the live title-count pill.
// It is NOT sticky — it scrolls away with the page; only the category
// chip rail (rendered separately by the store layout) stays pinned
// (owner decision, 2026-12-02). There is deliberately no search box
// here — the hero carries the store's one search.
// The pill counts the two storefronts separately (platform split,
// 2026-12-04): PC titles and Android apps are different catalogues,
// and the pill says so instead of one mixed number.
export default function Header({ siteName, pcCount = 0, androidCount = 0, gamesCount = 0 }) {
  const [first, ...rest] = (siteName || "SoftBazaar").split(/(?<=^.{4})/);
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link className="brand" href="/" aria-label={`${siteName} home`}>
          <img className="brand-mark" src="/brand-mark.png" alt="" width={42} height={42} />
          <span className="brand-name">
            {first}
            <em>{rest.join("")}</em>
          </span>
        </Link>
        <nav className="header-links" aria-label="Site">
          <Link href="/all">All software</Link>
          <Link href="/android">Android apps</Link>
          <Link href="/games">PC games</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#featured">Featured</Link>
          <Link href="/#top-shelves">Top shelves</Link>
          <Link href="/about">About</Link>
        </nav>
        <Link className="header-pill" href="/all"
          aria-label={`Browse all ${pcCount} PC titles, ${androidCount} Android apps and ${gamesCount} games`}
        >
          <strong>{pcCount}</strong>&nbsp;PC titles · <strong>{androidCount}</strong>&nbsp;Android apps · <strong>{gamesCount}</strong>&nbsp;games
        </Link>
      </div>
    </header>
  );
}
