import CatalogBrowser from "../../../components/CatalogBrowser";
import PlatformSwitch from "../../../components/PlatformSwitch";
import { CATEGORIES } from "../../../lib/categories";
import {
  ANDROID_CATEGORIES,
  isAndroidEntry,
  isPcEntry,
} from "../../../lib/android-categories";
import { getActiveSoftware } from "../../../lib/software";

export const metadata = {
  title: "All software — the full catalogue",
  description:
    "Every title on SoftBazaar in one place — free and paid, honestly labelled. Sort A–Z, newest or free first; filter by licence, platform and category. Every download comes directly from the developer.",
  alternates: { canonical: "/all" },
};

// The full catalogue on one page (retest #6), split by platform
// (2026-12-04): the page opens on the PC catalogue — every PC title,
// PC categories — and the platform switch at the top flips it to the
// Android catalogue, where the category filter speaks Android shelves.
// The two never share one grid.
export default async function AllSoftwarePage({ searchParams }) {
  const platform = searchParams?.platform === "android" ? "android" : "pc";
  const all = await getActiveSoftware();
  const pcCount = all.filter(isPcEntry).length;
  const androidCount = all.length - pcCount;

  if (platform === "android") {
    // The browser filters on `category`; Android entries carry their
    // shelf in `androidCategory`, so it is presented as the category
    // for this view only — slugs, links and cards are untouched.
    const entries = all
      .filter(isAndroidEntry)
      .map((e, i) => ({ ...e, category: e.androidCategory, _idx: i }));
    return (
      <div className="wrap">
        <div className="all-switch">
          <PlatformSwitch active="android" pcHref="/all" androidHref="/all?platform=android" />
        </div>
        <div className="page-head">
          <h1>All Android apps</h1>
          <p>
            The whole phone shelf on one page — {androidCount} apps across{" "}
            {ANDROID_CATEGORIES.length} categories, every one linked to its
            official listing. Looking for PC software? It has{" "}
            {pcCount} titles of its own, one switch away.
          </p>
        </div>
        <section className="shelf" style={{ paddingTop: 22 }}>
          <CatalogBrowser entries={entries} categories={ANDROID_CATEGORIES} />
        </section>
      </div>
    );
  }

  const pcCategories = CATEGORIES.filter((c) => c.slug !== "android-apps");
  const entries = all
    .filter(isPcEntry)
    .map((e, i) => ({ ...e, _idx: i }));
  return (
    <div className="wrap">
      <div className="all-switch">
        <PlatformSwitch active="pc" pcHref="/all" androidHref="/all?platform=android" />
      </div>
      <div className="page-head">
        <h1>All software</h1>
        <p>
          The whole PC store on one shelf — {pcCount} titles across{" "}
          {pcCategories.length} categories, free and paid side by side and
          labelled in plain sight. Every download comes directly from the
          developer. Android apps live in their own store — {androidCount}{" "}
          of them, one switch away.
        </p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        <CatalogBrowser entries={entries} categories={pcCategories} />
      </section>
    </div>
  );
}
