"use client";
import Link from "next/link";
import SoftwareCard from "./SoftwareCard";
import { useWishlist } from "./Wishlist";

// The wishlist shelf: saved slugs live in the visitor's browser, so
// this grid filters the full catalogue client-side. Titles stay in
// the order they were saved, newest save last.
export default function WishlistGrid({ entries }) {
  const { list } = useWishlist();
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const saved = list.map((slug) => bySlug.get(slug)).filter(Boolean);

  if (!saved.length) {
    return (
      <div className="wish-empty">
        <p>
          <strong>Nothing saved yet.</strong> Tap the heart on any title
          and it will wait for you here — no account needed, it stays in
          your browser.
        </p>
        <p>
          <Link href="/all">Browse all software</Link>
          {" · "}
          <Link href="/deals">See free deals</Link>
        </p>
      </div>
    );
  }
  return (
    <>
      <p className="wish-note" role="status">
        {saved.length} saved {saved.length === 1 ? "title" : "titles"} —
        tap a heart again to remove it.
      </p>
      <div className="grid">
        {saved.map((e) => (
          <SoftwareCard key={e.slug} entry={e} />
        ))}
      </div>
    </>
  );
}
