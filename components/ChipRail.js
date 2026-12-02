"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "../lib/categories";

// Rail display order (owner decision, 2026-12-02): the shelves people
// actually come for first — video editing, development, design — and
// Browsers last, since everyone already has one. This orders ONLY the
// chip rail; lib/categories.js keeps the canonical list for the rest
// of the site (footer, sitemap, shelves).
const RAIL_ORDER = [
  "video-editing",
  "programming-development",
  "photo-design",
  "office-productivity",
  "screen-recording-streaming",
  "gaming",
  "pdf-tools",
  "security-antivirus",
  "communication",
  "system-utilities",
  "audio-music",
  "media-players",
  "download-internet",
  "cloud-backup",
  "browsers",
];
const railCategories = RAIL_ORDER.map((slug) =>
  CATEGORIES.find((c) => c.slug === slug)
).filter(Boolean);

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
        {railCategories.map((c) => (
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
