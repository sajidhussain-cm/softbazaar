"use client";
import { useMemo, useState } from "react";
import SoftwareCard from "./SoftwareCard";
import { sortEntries } from "./CatalogBrowser";

// Search results with the same sort options as the catalogue shelves
// (owner-approved, 2026-12-17). Default keeps the search engine's
// relevance order; picking a sort reorders inside each platform
// group so PC / Android / Games never mix.
const SORTS = [
  { value: "relevance", label: "Best match" },
  { value: "popular", label: "Most Popular" },
  { value: "rated", label: "Highest Rated" },
  { value: "az", label: "Name A – Z" },
  { value: "size", label: "Smallest Size" },
];

export default function SearchResults({ groups, grouped }) {
  const [sort, setSort] = useState("relevance");
  const sorted = useMemo(
    () =>
      groups.map((g) => ({
        ...g,
        entries: sort === "relevance" ? g.entries : sortEntries(g.entries, sort),
      })),
    [groups, sort]
  );
  return (
    <div>
      <div className="catalog-controls" style={{ paddingTop: 18 }}>
        <span className="catalog-count" role="status">
          {groups.reduce((n, g) => n + g.entries.length, 0)} titles
        </span>
        <div className="catalog-filters">
          <label>
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {sorted.map((g) =>
        grouped ? (
          <section className="shelf" style={{ paddingTop: 26 }} key={g.title}>
            <div className="search-group-head">
              <h2>{g.title}</h2>
              <span className="count">
                {g.entries.length} {g.entries.length === 1 ? "title" : "titles"}
              </span>
            </div>
            <div className="grid">
              {g.entries.map((e) => (
                <SoftwareCard key={e.slug} entry={e} />
              ))}
            </div>
          </section>
        ) : (
          <section className="shelf" style={{ paddingTop: 26 }} key={g.title}>
            <div className="grid">
              {g.entries.map((e) => (
                <SoftwareCard key={e.slug} entry={e} />
              ))}
            </div>
          </section>
        )
      )}
    </div>
  );
}
