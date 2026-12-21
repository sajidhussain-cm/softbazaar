"use client";
import { useEffect, useRef } from "react";

// The site promo in the top band of the HOMEPAGE hero only
// (owner-approved, 2026-12-04). The clip sits behind the platform
// switch, eyebrow and headline and dissolves into the Sky wash below
// the "Straight from the developer" line — the fade lives in CSS
// (.hero-video mask + veil in app/globals.css), so this component is
// only the player: autoplay, muted, looping, inline. The poster is
// the first paint (and the whole show for reduced-motion visitors,
// where CSS swaps the <video> for the still frame and the effect
// below makes sure nothing tries to play).
export default function HeroVideo() {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.removeAttribute("autoplay");
      v.pause();
      return;
    }
    // React renders the muted attribute, but some browsers only honour
    // the muted *property* for autoplay — set both, then nudge play.
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }, []);

  return (
    <div className="hero-video" aria-hidden="true">
      <video
        ref={ref}
        className="hero-video-el"
        src="/videos/hero-promo.mp4"
        poster="/videos/hero-promo-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        tabIndex={-1}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="hero-video-img"
        src="/videos/hero-promo-poster.jpg"
        alt=""
      />
      <div className="hero-video-veil" />
    </div>
  );
}
