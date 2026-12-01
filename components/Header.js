import Link from "next/link";
import ChipRail from "./ChipRail";

// Sticky store header: brand, section links, the live title-count pill,
// and the category chip rail. There is deliberately no search box here —
// the hero carries the store's one search (owner decision, 2026-12-02).
export default function Header({ siteName, totalCount = 0 }) {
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
          <Link href="/#categories">Categories</Link>
          <Link href="/#featured">Featured</Link>
          <Link href="/#top-shelves">Top shelves</Link>
          <Link href="/about">About</Link>
        </nav>
        <span className="header-pill">
          <strong>{totalCount}</strong>&nbsp;free titles
        </span>
      </div>
      <ChipRail />
    </header>
  );
}
