"use client";
import { useEffect } from "react";

// Client half of an ad unit: once the <ins> is in the DOM, ask AdSense
// to fill it. The loader script itself is emitted once by AdSlot.
export default function AdPush() {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* AdSense not ready (blocked / still loading) — the unit stays
         empty rather than breaking the page. */
    }
  }, []);
  return null;
}
