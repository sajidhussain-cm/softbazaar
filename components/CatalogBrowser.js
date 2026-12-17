"use client";
import { useMemo, useState } from "react";
import SoftwareCard, { isPaidLicense } from "./SoftwareCard";

// The catalogue browser (retest #6 + #7): one interactive shelf used
// by /all and by every category page — a live result count, sorting
// (A–Z / newest / free first), licence and platform filters (plus a
// category filter on /all), and load-more paging so a 205-title shelf
// never dumps every card at once. All filtering is client-side over
// the server-rendered catalog: no extra requests, no waiting.
const LICENCES = [
  { value: "all", label: "All licences" },
  { value: "free", label: "Free & open source" },
  { value: "paid", label: "Paid" },
];
const PLATFORMS = ["Windows", "macOS", "Linux", "Android", "Chrome", "Firefox"];
const SORTS = [
  { value: "az", label: "Name A – Z" },
  { value: "popular", label: "Most Popular" },
  { value: "rated", label: "Highest Rated" },
  { value: "size", label: "Smallest Size" },
  { value: "newest", label: "Newest first" },
  { value: "free", label: "Free first" },
];

// "119 MB" / "1.4 GB" / "800 KB" → megabytes for the size sort.
// Titles without a recorded size sort last, never as zero.
export function sizeInMb(fileSize) {
  const m = String(fileSize || "").match(/([\d.]+)\s*(KB|MB|GB)/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  const unit = m[2].toUpperCase();
  return unit === "GB" ? n * 1024 : unit === "KB" ? n / 1024 : n;
}

// Real store downloads ("1B+", "500M+") as a sortable number; titles
// without a store figure fall back to genuine gateway clicks.
export function downloadsValue(entry) {
  if (entry.publicStats?.downloadsCount) return entry.publicStats.downloadsCount;
  const m = String(entry.storeDownloads || "").match(/([\d.]+)\s*([KMB])?/i);
  if (m) {
    const mult = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || "").toUpperCase()] || 1;
    return parseFloat(m[1]) * mult;
  }
  return entry.downloads || 0;
}

export function ratingValue(entry) {
  if (entry.publicStats?.rating) return entry.publicStats.rating;
  if (entry.publicStats?.ratingPct) return entry.publicStats.ratingPct / 20;
  return entry.storeRating || entry.rating || 0;
}

export function sortEntries(entries, sort) {
  const out = [...entries];
  const byName = (a, b) => a.name.localeCompare(b.name);
  if (sort === "az") out.sort(byName);
  else if (sort === "popular")
    // Genuine /get download clicks first; Featured flag breaks the
    // long tail of titles nobody has downloaded through us yet.
    out.sort(
      (a, b) =>
        downloadsValue(b) - downloadsValue(a) ||
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        byName(a, b)
    );
  else if (sort === "rated")
    // Approved-review average; unrated titles go last, most-reviewed
    // wins a tie.
    out.sort(
      (a, b) =>
        ratingValue(b) - ratingValue(a) ||
        (b.ratingCount || 0) - (a.ratingCount || 0) ||
        byName(a, b)
    );
  else if (sort === "size")
    out.sort((a, b) => {
      const sa = sizeInMb(a.fileSize);
      const sb = sizeInMb(b.fileSize);
      if (sa === null && sb === null) return byName(a, b);
      if (sa === null) return 1;
      if (sb === null) return -1;
      return sa - sb || byName(a, b);
    });
  else if (sort === "free")
    out.sort(
      (a, b) =>
        Number(isPaidLicense(a.license)) - Number(isPaidLicense(b.license)) ||
        byName(a, b)
    );
  else if (sort === "newest")
    out.sort(
      (a, b) =>
        String(b.added || "").localeCompare(String(a.added || "")) ||
        (b._idx || 0) - (a._idx || 0)
    );
  return out;
}

export default function CatalogBrowser({
  entries,
  categories = null,
  pageSize = 24,
}) {
  const [sort, setSort] = useState("az");
  const [licence, setLicence] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [category, setCategory] = useState("all");
  const [shown, setShown] = useState(pageSize);

  const filtered = useMemo(() => {
    let out = entries.filter((e) => {
      if (licence === "free" && isPaidLicense(e.license)) return false;
      if (licence === "paid" && !isPaidLicense(e.license)) return false;
      if (platform !== "all" && !(e.platforms || []).includes(platform))
        return false;
      if (categories && category !== "all" && e.category !== category)
        return false;
      return true;
    });
    return sortEntries(out, sort);
  }, [entries, sort, licence, platform, category, categories]);

  const visible = filtered.slice(0, shown);
  const reset = (fn) => (v) => {
    fn(v);
    setShown(pageSize);
  };

  return (
    <div>
      <div className="catalog-controls">
        <span className="catalog-count" role="status">
          {filtered.length} {filtered.length === 1 ? "title" : "titles"}
        </span>
        <div className="catalog-filters">
          {categories ? (
            <label>
              Category
              <select
                value={category}
                onChange={(e) => reset(setCategory)(e.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label>
            Licence
            <select
              value={licence}
              onChange={(e) => reset(setLicence)(e.target.value)}
            >
              {LICENCES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Platform
            <select
              value={platform}
              onChange={(e) => reset(setPlatform)(e.target.value)}
            >
              <option value="all">All platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort
            <select
              value={sort}
              onChange={(e) => reset(setSort)(e.target.value)}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {visible.length ? (
        <div className="grid">
          {visible.map((e) => (
            <SoftwareCard key={e.slug} entry={e} />
          ))}
        </div>
      ) : (
        <p className="empty">
          <strong>No titles match those filters.</strong> Loosen a filter
          above — or browse the full shelves from the categories at the top.
        </p>
      )}
      {filtered.length > shown ? (
        <div className="load-more-row">
          <button
            type="button"
            className="btn-ghost load-more"
            onClick={() => setShown((n) => n + pageSize)}
          >
            Show more titles ({filtered.length - shown} left)
          </button>
        </div>
      ) : null}
    </div>
  );
}
