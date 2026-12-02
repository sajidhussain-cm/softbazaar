"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "../lib/categories";

// The category chip rail. Its active chip is derived from the live route
// (usePathname), never from a value frozen at render time: "/" lights
// "All software", "/category/<slug>" lights that category, and every
// other route (search, detail, prose pages) lights nothing — no chip
// claims a shelf the visitor is not on. The rail also carries the
// #categories anchor: since the homepage's category-tile band was
// removed (owner decision, 2026-12-02), the header's "Categories" link
// lands here — the rail IS the category index.
export default function ChipRail() {
  const pathname = usePathname() || "/";
  let active = null;
  if (pathname === "/") active = "home";
  else if (pathname.startsWith("/category/"))
    active = pathname.split("/")[2] || null;

  return (
    <div className="chip-rail" id="categories">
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
  );
}
