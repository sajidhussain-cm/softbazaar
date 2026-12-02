"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Navigation feedback without a Suspense boundary (retest #9/N4):
// a loading.tsx here would start streaming the shell with a 200
// before a detail page can answer notFound(), turning real 404s
// into soft ones — so instead this thin bar appears the moment an
// internal link is clicked and clears when the route actually
// changes. The link never looks dead; the status codes stay honest.
export default function NavProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setActive(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    function onClick(e) {
      const a = e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("/") || href.startsWith("/get/")) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(href, window.location.href);
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      )
        return;
      setActive(true);
      // Safety: never leave the bar stuck if the navigation is
      // cancelled (e.g. the click was on a download that stays put).
      window.setTimeout(() => setActive(false), 6000);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!active) return null;
  return <div className="nav-progress" aria-hidden="true" />;
}
