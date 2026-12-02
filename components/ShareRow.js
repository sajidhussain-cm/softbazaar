"use client";
import { useState } from "react";

// Share row for detail pages: WhatsApp (the way software actually
// travels in this store's home market) plus a copy-the-link button.
// Both carry the title's own page URL — never the raw download URL.
export default function ShareRow({ name, url }) {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(`${name} — download it from the developer, via SoftBazaar: ${url}`);
  return (
    <div className="share-row">
      <span className="share-label">Share {name}:</span>
      <a
        className="share-btn wa"
        href={`https://wa.me/?text=${text}`}
        target="_blank"
        rel="noopener"
        aria-label={`Share ${name} on WhatsApp`}
      >
        WhatsApp
      </a>
      <button
        type="button"
        className="share-btn"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
