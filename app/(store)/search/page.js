import SoftwareCard from "../../../components/SoftwareCard";
import SearchBox from "../../../components/SearchBox";
import { getActiveSoftware, searchSoftware } from "../../../lib/software";
import { categoryBySlug } from "../../../lib/categories";

export const metadata = {
  title: "Search",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }) {
  const q = (searchParams?.q || "").trim();
  const all = await getActiveSoftware();
  const results = q
    ? searchSoftware(all, q, (slug) => categoryBySlug(slug)?.name || slug)
    : [];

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
        <section className="shelf" style={{ paddingTop: 26 }}>
          <div className="grid">
            {results.map((e) => (
              <SoftwareCard key={e.slug} entry={e} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
