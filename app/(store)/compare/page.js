import Link from "next/link";
import { socialMeta } from "../../../lib/site";
import AppTile from "../../../components/AppTile";
import ComparePicker from "../../../components/ComparePicker";
import { COMPARISONS, comparisonSlug } from "../../../lib/comparisons";
import { getActiveSoftware } from "../../../lib/software";

export const metadata = {
  title: "Comparisons — head-to-head, from the shelves",
  description:
    "Honest head-to-head comparisons between real titles on SoftBazaar — the facts side by side, and a plain verdict on who should pick which.",
  alternates: { canonical: "/compare" },
  ...socialMeta("Comparisons — head-to-head, from the shelves | SoftBazaar", "Honest head-to-head comparisons between real titles on SoftBazaar — the facts side by side, and a plain verdict on who should pick which.", "/compare"),
};

export default async function CompareIndex({ searchParams }) {
  const all = await getActiveSoftware();
  const bySlug = new Map(all.map((e) => [e.slug, e]));
  const pairs = COMPARISONS.map((c) => ({
    c,
    a: bySlug.get(c.a),
    b: bySlug.get(c.b),
  })).filter((p) => p.a && p.b);
  const slim = all.map((e) => ({
    slug: e.slug,
    name: e.name,
    tagline: e.tagline,
    license: e.license,
    price: e.price || null,
    platforms: e.platforms,
    fileSize: e.fileSize || null,
    version: e.version || null,
    developer: e.developer,
    features: e.features || [],
    icon: e.icon || null,
    accentColor: e.accentColor,
  }));
  const initialA = bySlug.has(searchParams?.a) ? searchParams.a : "";
  const initialB = bySlug.has(searchParams?.b) ? searchParams.b : "";

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Comparisons</h1>
        <p>
          Pick any two titles on the shelves and see their facts side by
          side — or start from a written head-to-head below, where a
          verdict names who each one suits.
        </p>
      </div>
      <ComparePicker entries={slim} initialA={initialA} initialB={initialB} />
      <h2 className="related-h">Written head-to-heads</h2>
      <div className="guide-grid">
        {pairs.map(({ c, a, b }) => (
          <Link key={comparisonSlug(c)} className="guide-card" href={`/compare/${comparisonSlug(c)}`}>
            <span className="guide-kicker">Head to head</span>
            <h2>{a.name} vs {b.name}</h2>
            <p>{c.intro.split(". ")[0]}.</p>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <AppTile entry={a} size="sm" />
              <span className="guide-kicker" style={{ color: "var(--ink-faint)" }}>vs</span>
              <AppTile entry={b} size="sm" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
