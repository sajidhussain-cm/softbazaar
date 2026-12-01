import Link from "next/link";
import SearchBox from "./SearchBox";
import { CATEGORIES } from "../lib/categories";

// Sticky store header: brand, the wide search (the store's front door),
// and the category chip rail. `active` is a category slug, "home", or null.
export default function Header({ siteName, active = null }) {
  const [first, ...rest] = (siteName || "SoftBazaar").split(/(?<=^.{4})/);
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link className="brand" href="/" aria-label={`${siteName} home`}>
          <span className="brand-tile">
            <img src="/brand-mark.png" alt="" width={30} height={30} />
          </span>
          <span className="brand-name">
            {first}
            <em>{rest.join("")}</em>
          </span>
        </Link>
        <div className="header-search">
          <SearchBox />
        </div>
        <nav className="header-links" aria-label="Site">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="chip-rail">
        <div className="wrap chip-row">
          <Link className={`chip${active === "home" ? " on" : ""}`} href="/">
            All software
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              className={`chip${active === c.slug ? " on" : ""}`}
              href={`/category/${c.slug}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
