"use client";
import { useEffect } from "react";

// Registers the service worker (public/sw.js) once the page has loaded.
// The worker only caches static assets cache-first and pages
// network-first — it never touches the API, the admin or downloads.
export default function SwRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support is an enhancement, never a requirement */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
