"use client";
import { useState } from "react";

// The one download control, used on cards, the Featured rail, detail
// pages, guides and comparisons (retest fixes #8 + #18, 2026-12-02):
//  • ONE line, short label — "Download <Name>" for free titles,
//    "Get <Name>" for paid ones — with a small "from the official
//    site" subtext under it, at a fixed height, so long names can
//    never wrap the button into a tall pill again.
//  • Click feedback: the moment it is clicked, an in-page note
//    appears under the button saying where the visitor is being sent
//    and carrying a plain direct link to the developer's official
//    address — the fallback if a browser blocks the new tab or
//    quietly swallows the download (the /get route itself answers
//    302; what some browsers do with the file is outside its reach).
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
  name,
  developer,
  directUrl,
  big = false,
}) {
  const [sent, setSent] = useState(false);
  const label = paid ? `Get ${name}` : `Download ${name}`;
  return (
    <span className={big ? "dl-wrap big" : "dl-wrap"}>
      <a
        className={big ? "dl-btn big stacked" : "dl-btn stacked"}
        href={href}
        target={target}
        rel={rel}
        aria-label={
          paid
            ? `Get ${name} from the official site`
            : `Download ${name} from the developer`
        }
        onClick={() => setSent(true)}
      >
        <span className="dl-line">
          <DownloadArrow />
          <span className="dl-name">{label}</span>
        </span>
        <span className="dl-sub">
          {paid ? "on the official site" : "from the official site"}
        </span>
      </a>
      {sent ? (
        <span className="dl-note" role="status">
          {paid ? (
            <>
              Opening {developer}&rsquo;s official page&hellip;{" "}
            </>
          ) : (
            <>
              Opening {developer}&rsquo;s official download page&hellip;{" "}
            </>
          )}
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
