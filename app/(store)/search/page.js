import SoftwareCard from "../../../components/SoftwareCard";
import SearchBox from "../../../components/SearchBox";
import { getActiveSoftware, searchSoftware } from "../../../lib/software";
import { categoryBySlug } from "../../../lib/categories";
import { isAndroidEntry } from "../../../lib/android-categories";

export const metadata = {
  title: "Search",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

function ResultGroup({ title, entries }) {
  if (!entries.length) return null;
  return (
    <section className="shelf" style={{ paddingTop: 26 }}>
      <div className="search-group-head">
        <h2>{title}</h2>
        <span className="count">
          {entries.length} {entries.length === 1 ? "title" : "titles"}
        </span>
      </div>
      <div className="grid">
        {entries.map((e) => (
          <SoftwareCard key={e.slug} entry={e} />
        ))}
      </div>
    </section>
  );
}

// Search stays global — one box for the whole store — but the results
// are grouped by platform (platform split, 2026-12-04): PC software
// under its own heading, Android apps under theirs, each card badged,
// so the two storefronts never blur into one mixed list.
export default async function SearchPage({ searchParams }) {
  const q = (searchParams?.q || "").trim();
  const all = await getActiveSoftware();
  const results = q
    ? searchSoftware(all, q, (slug) => categoryBySlug(slug)?.name || slug)
    : [];
  const pcResults = results.filter((e) => !isAndroidEntry(e));
  const androidResults = results.filter(isAndroidEntry);
  const grouped = pcResults.length > 0 && androidResults.length > 0;

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{q ? `Results for “${q}”` : "Search the store"}</h1>
        <p>
          {q
            ? results.length
              ? `${results.length} ${results.length === 1 ? "title matches" : "titles match"} your search.`
              : "Nothing on the shelves matches that — try a shorter word, or browse the categories above."
            : "Type a name or a job — “Firefox”, “photo editor”, “password”."}
        </p>
      </div>
      <div style={{ maxWidth: 560, paddingTop: 18 }}>
        <SearchBox defaultValue={q} autoFocus={!q} />
      </div>
      {q && results.length ? (
        grouped ? (
          <>
            <ResultGroup title="PC software" entries={pcResults} />
            <ResultGroup title="Android apps" entries={androidResults} />
          </>
        ) : (
          <section className="shelf" style={{ paddingTop: 26 }}>
            <div className="grid">
              {results.map((e) => (
                <SoftwareCard key={e.slug} entry={e} />
              ))}
            </div>
          </section>
        )
      ) : null}
    </div>
  );
}
