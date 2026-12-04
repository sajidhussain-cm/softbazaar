"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "../lib/categories";
import { ANDROID_CATEGORIES } from "../lib/android-categories";
import { ANDROID_GAME_CATEGORIES, PC_GAME_CATEGORIES } from "../lib/game-categories";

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
  "browser-extensions",
  "download-internet",
  "cloud-backup",
  "browsers",
];
const railCategories = RAIL_ORDER.map((slug) =>
  CATEGORIES.find((c) => c.slug === slug)
).filter(Boolean);

// The category chip rail. Platform split (2026-12-04): the rail shows
// the shelves of the storefront the visitor is standing in — PC
// categories everywhere, Android categories inside /android — so the
// two platforms never mix in the navigation either. Its active chip is
// derived from the live route (usePathname), never from a value frozen
// at render time: "/" lights "All software", "/category/<slug>" lights
// that category, "/android" lights "All Android apps", and every other
// route lights nothing — no chip claims a shelf the visitor is not on.
// The rail also carries the #categories anchor: since the homepage's
// category-tile band was removed (owner decision, 2026-12-02), the
// header's "Categories" link lands here — the rail IS the category
// index.
//
// Retest #20 (2026-12-02): the row used to run off the right edge cut
// hard, with no hint it scrolled. It now wears the Featured rail's
// treatment — soft edge fades and ‹ › buttons that page the row; each
// button hides when its direction has nothing left to show.
export default function ChipRail() {
  const pathname = usePathname() || "/";
  const onAndroid = pathname === "/android" || pathname.startsWith("/android/");
  const onPcGames = pathname === "/games" || pathname.startsWith("/games/");
  const onAndroidGames = pathname === "/android/games" || pathname.startsWith("/android/games/");
  let active = null;
  let firstChip = { href: "/", label: "All software" };
  let chips = railCategories.map((c) => ({
    slug: c.slug,
    name: c.name,
    href: `/category/${c.slug}`,
  }));
  if (onAndroidGames) {
    firstChip = { href: "/android/games", label: "All Android games" };
    chips = ANDROID_GAME_CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      href: `/android/games/category/${c.slug}`,
    }));
    if (pathname === "/android/games") active = "home";
    else if (pathname.startsWith("/android/games/category/"))
      active = pathname.split("/")[4] || null;
  } else if (onPcGames) {
    firstChip = { href: "/games", label: "All PC games" };
    chips = PC_GAME_CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      href: `/games/category/${c.slug}`,
    }));
    if (pathname === "/games") active = "home";
    else if (pathname.startsWith("/games/category/"))
      active = pathname.split("/")[3] || null;
  } else if (onAndroid) {
    firstChip = { href: "/android", label: "All Android apps" };
    chips = ANDROID_CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      href: `/android/category/${c.slug}`,
    }));
    if (pathname === "/android") active = "home";
    else if (pathname.startsWith("/android/category/"))
      active = pathname.split("/")[3] || null;
  } else {
    if (pathname === "/") active = "home";
    else if (pathname.startsWith("/category/"))
      active = pathname.split("/")[2] || null;
  }

  const rowRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const update = () => {
      setCanLeft(el.scrollLeft > 4);
      setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const page = (dir) => {
    const el = rowRef.current;
    if (el) el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <div className="chip-rail" id="categories">
      <div className="wrap chip-rail-inner">
        <button
          type="button"
          className="chip-arrow left"
          aria-label="Scroll categories left"
          onClick={() => page(-1)}
          hidden={!canLeft}
        >
          ‹
        </button>
        <div className="chip-row" ref={rowRef}>
          <Link className={`chip${active === "home" ? " on" : ""}`} href={firstChip.href}>
            {firstChip.label}
          </Link>
          {chips.map((c) => (
            <Link
              key={c.slug}
              className={`chip${active === c.slug ? " on" : ""}`}
              href={c.href}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="chip-arrow right"
          aria-label="Scroll categories right"
          onClick={() => page(1)}
          hidden={!canRight}
        >
          ›
        </button>
      </div>
    </div>
  );
}
