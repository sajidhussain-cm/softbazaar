"use client";
import { useState } from "react";

// Homepage hero paragraph (owner order, 2026-12-17): on mobile the
// full text pushed the search bar and the Software/Games switch too
// far down, so small screens show the first two lines with a
// "Read more" toggle. The complete text stays in the page (SEO and
// desktop are untouched) — only its mobile presentation collapses.
export default function HeroSub({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="hero-sub-wrap">
      <p className={`hero-sub${open ? " hero-sub-open" : ""}`}>{children}</p>
      <button
        type="button"
        className="hero-sub-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Read less" : "Read more"}
      </button>
    </div>
  );
}
