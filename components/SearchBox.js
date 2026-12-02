"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// The store's one search box (hero + search page), with a live
// suggestion dropdown. The slim catalog index is fetched once from
// /api/suggest when the box is first used and filtered on the client:
// title matches first, then category matches. Keyboard: ↑/↓ move,
// Enter opens the highlighted title (or submits the search when none
// is highlighted), Esc closes. Picking a title goes straight to its
// page; the last row always offers the full results page.
let indexCache = null;
let indexPromise = null;
function loadIndex() {
  if (indexCache) return Promise.resolve(indexCache);
  if (!indexPromise) {
    indexPromise = fetch("/api/suggest")
      .then((r) => (r.ok ? r.json() : { index: [] }))
      .then((d) => {
        indexCache = d.index || [];
        return indexCache;
      })
      .catch(() => []);
  }
  return indexPromise;
}

function initials(name) {
  const words = String(name || "?").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] || "?";
  if (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w))
    return w[0] + w.slice(1, 2).toLowerCase();
  return w.slice(0, 2).replace(/^./, (c) => c.toUpperCase());
}

export default function SearchBox({ autoFocus = false, defaultValue = "" }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [index, setIndex] = useState(indexCache);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/\s+/g, " ");
    if (!index || needle.length < 1) return [];
    // Job phrases name a whole shelf ("video editor" → Video Editing) —
    // the same map the results page ranks with (lib/software.js).
    const PHRASE_CATEGORY = {
      "video editor": "video-editing", "video editing": "video-editing",
      "photo editor": "photo-design", "image editor": "photo-design",
      "web browser": "browsers", "anti virus": "security-antivirus",
      "anti-virus": "security-antivirus", "pdf editor": "pdf-tools",
      "pdf reader": "pdf-tools", "audio editor": "audio-music",
      "screen recorder": "screen-recording-streaming",
      "download manager": "download-internet",
    };
    const phraseCat = PHRASE_CATEGORY[needle];
    const byName = index.filter((e) => e.name.toLowerCase().includes(needle));
    const byCat = index.filter(
      (e) =>
        !byName.includes(e) &&
        (e.categorySlug === phraseCat ||
          e.category.toLowerCase().includes(needle))
    );
    return [...byName, ...byCat].slice(0, 7);
  }, [index, q]);

  const showDropdown = open && q.trim().length >= 1 && index;

  function ensureIndex() {
    if (!index) loadIndex().then(setIndex);
  }

  function goTo(entry) {
    setOpen(false);
    router.push(`/software/${entry.slug}`);
  }

  function onKeyDown(e) {
    if (!showDropdown) return;
    const total = matches.length + 1; // + the "see all results" row
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % total);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + total) % total);
    } else if (e.key === "Enter") {
      if (active >= 0 && active < matches.length) {
        e.preventDefault();
        goTo(matches[active]);
      } else if (active === matches.length) {
        // "See all results" row — let the form submit naturally.
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="search-wrap" ref={wrapRef}>
      <form className="search-box" action="/search" method="get" role="search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          name="q"
          placeholder="Search software — try “video editor” or “antivirus”"
          aria-label="Search software"
          autoComplete="off"
          role="combobox"
          aria-expanded={Boolean(showDropdown)}
          aria-controls="search-suggest"
          aria-activedescendant={active >= 0 ? `suggest-${active}` : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(-1);
            setOpen(true);
            ensureIndex();
          }}
          onFocus={() => {
            setOpen(true);
            ensureIndex();
          }}
          onKeyDown={onKeyDown}
        />
        <button type="submit">Search</button>
      </form>
      {showDropdown ? (
        <div className="suggest" id="search-suggest" role="listbox" aria-label="Search suggestions">
          {matches.map((entry, i) => (
            <button
              key={entry.slug}
              type="button"
              id={`suggest-${i}`}
              role="option"
              aria-selected={active === i}
              className={active === i ? "suggest-item active" : "suggest-item"}
              onMouseDown={(e) => {
                e.preventDefault();
                goTo(entry);
              }}
              onMouseEnter={() => setActive(i)}
            >
              {entry.icon ? (
                <img src={entry.icon} alt="" width={26} height={26} aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  style={{
                    width: 26, height: 26, borderRadius: 7, display: "inline-grid",
                    placeItems: "center", color: "#fff", fontSize: 11, fontWeight: 700,
                    background: entry.accentColor, flexShrink: 0,
                  }}
                >
                  {initials(entry.name)}
                </span>
              )}
              <span className="suggest-name">{entry.name}</span>
              <span className="suggest-cat">{entry.category}</span>
            </button>
          ))}
          <button
            type="button"
            id={`suggest-${matches.length}`}
            role="option"
            aria-selected={active === matches.length}
            className={active === matches.length ? "suggest-item suggest-all active" : "suggest-item suggest-all"}
            onMouseDown={(e) => {
              e.preventDefault();
              setOpen(false);
              router.push(`/search?q=${encodeURIComponent(q.trim())}`);
            }}
            onMouseEnter={() => setActive(matches.length)}
          >
            {matches.length
              ? `See all results for “${q.trim()}” →`
              : `Search for “${q.trim()}” →`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
