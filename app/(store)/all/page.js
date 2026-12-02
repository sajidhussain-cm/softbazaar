import CatalogBrowser from "../../../components/CatalogBrowser";
import { CATEGORIES } from "../../../lib/categories";
import { getActiveSoftware } from "../../../lib/software";

export const metadata = {
  title: "All software — the full catalogue",
  description:
    "Every title on SoftBazaar in one place — free and paid, honestly labelled. Sort A–Z, newest or free first; filter by licence, platform and category. Every download comes directly from the developer.",
  alternates: { canonical: "/all" },
};

// The full catalogue on one page (retest #6): the count up top, then
// the shared browser — sort, licence/platform/category filters and
// load-more paging over the whole shelf.
export default async function AllSoftwarePage() {
  const all = await getActiveSoftware();
  const entries = all.map((e, i) => ({ ...e, _idx: i }));
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>All software</h1>
        <p>
          The whole store on one shelf — {all.length} titles across{" "}
          {CATEGORIES.length} categories, free and paid side by side and
          labelled in plain sight. Every download comes directly from the
          developer.
        </p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        <CatalogBrowser entries={entries} categories={CATEGORIES} />
      </section>
    </div>
  );
}
