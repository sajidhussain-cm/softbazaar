import Link from "next/link";
import { WishlistLink } from "./Wishlist";

// Store header: brand and section links. It is NOT sticky — it scrolls
// away with the page; only the category chip rail (rendered separately
// by the store layout) stays pinned (owner decision, 2026-12-02).
// There is deliberately no search box here — the hero carries the
// store's one search — and no title-count pill: the owner asked for
// the counts announcement to go (2026-12-04), so the header stays
// clean and lets the shelves speak for themselves.
export default function Header({ siteName }) {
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
          <Link href="/deals">Free Deals</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#featured">Featured</Link>
          <Link href="/#top-shelves">Top shelves</Link>
          <Link href="/about">About</Link>
        </nav>
        <details className="mobile-menu">
          <summary aria-label="Open menu">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            Menu
          </summary>
          <nav className="mobile-menu-panel" aria-label="Site">
            <Link href="/all">All software</Link>
            <Link href="/android">Android apps</Link>
            <Link href="/games">PC games</Link>
            <Link href="/deals">Free Deals</Link>
            <Link href="/#categories">Categories</Link>
            <Link href="/about">About</Link>
          </nav>
        </details>
        <WishlistLink />
      </div>
    </header>
  );
}
