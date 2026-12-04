"use client";
import { useState } from "react";

// The one download control, used on cards, the Featured rail, detail
// pages, guides and comparisons. Owner wording pass (2026-12-04):
//  • ONE line, ONE word or one short action — "Download" for free
//    titles, "Get" on paid cards, "Get from the official website" on
//    the paid detail page. No name inside the label, no "from the
//    official site" subtext under it: the site makes its
//    official-source promise once, in the promise band, not on every
//    button.
//  • Click feedback: the moment a gateway button is clicked, an
//    in-page note appears under it saying where the visitor is being
//    sent and carrying a plain direct link to the developer's own
//    address — the fallback if a browser blocks the new tab or quietly
//    swallows the download (the /get route itself answers 302; what
//    some browsers do with the file is outside its reach). Paid CARD
//    buttons are internal links to the detail page and carry no note.
export function DownloadArrow() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DownloadButton({
  href,
  target,
  rel,
  paid = false,
  label = "Download",
  name,
  developer,
  directUrl,
  big = false,
}) {
  const [sent, setSent] = useState(false);
  const ariaLabel = paid && label === "Get from the official website"
    ? `Get ${name} from the official website`
    : `${label} ${name}`;
  return (
    <span className={big ? "dl-wrap big" : "dl-wrap"}>
      <a
        className={big ? "dl-btn big" : "dl-btn"}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onClick={() => setSent(true)}
      >
        <span className="dl-line">
          <DownloadArrow />
          <span className="dl-name">{label}</span>
        </span>
      </a>
      {sent && directUrl ? (
        <span className="dl-note" role="status">
          Opening {developer}&rsquo;s download page&hellip;{" "}
          If nothing happened,{" "}
          <a href={directUrl} target="_blank" rel="noopener">
            use this direct link
          </a>
          .
        </span>
      ) : null}
    </span>
  );
}
