"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Wishlist (owner-approved, 2026-12-17): a visitor's saved titles,
// kept only in their own browser (localStorage) — no account, no
// server record. Every heart on the site and the header count stay
// in step through one custom event plus the storage event for other
// tabs.
const KEY = "softbazaar-wishlist";
const EVENT = "softbazaar-wishlist-change";

export function readWishlist() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function writeWishlist(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* private mode — the heart still toggles for this page view */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: list }));
}

export function useWishlist() {
  const [list, setList] = useState([]);
  useEffect(() => {
    setList(readWishlist());
    const onChange = (e) => setList(e.detail || readWishlist());
    const onStorage = (e) => {
      if (e.key === KEY) setList(readWishlist());
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  const toggle = (slug) => {
    const current = readWishlist();
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    setList(next);
    writeWishlist(next);
  };
  return { list, toggle };
}

function HeartIcon({ filled }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function WishlistButton({ slug, name, variant = "card" }) {
  const { list, toggle } = useWishlist();
  const saved = list.includes(slug);
  return (
    <button
      type="button"
      className={`wish-btn${variant === "detail" ? " wish-btn-detail" : ""}${saved ? " saved" : ""}`}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${name} from your wishlist`
          : `Save ${name} to your wishlist`
      }
      title={saved ? "Saved to wishlist" : "Save to wishlist"}
      onClick={() => toggle(slug)}
    >
      <HeartIcon filled={saved} />
      {variant === "detail" ? (
        <span>{saved ? "Saved to wishlist" : "Add to wishlist"}</span>
      ) : null}
    </button>
  );
}

export function WishlistLink() {
  const { list } = useWishlist();
  return (
    <Link
      href="/wishlist"
      className="wish-link"
      aria-label={`Your wishlist, ${list.length} saved ${list.length === 1 ? "title" : "titles"}`}
    >
      <HeartIcon filled={list.length > 0} />
      <span className="wish-link-label">Wishlist</span>
      {list.length ? <span className="wish-count">{list.length}</span> : null}
    </Link>
  );
}
