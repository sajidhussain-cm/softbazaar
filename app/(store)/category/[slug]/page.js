import { notFound } from "next/navigation";
import CardGrid from "../../../../components/CardGrid";
import { CATEGORIES, categoryBySlug } from "../../../../lib/categories";
import { getByCategory } from "../../../../lib/software";
import { SITE_NAME } from "../../../../lib/site";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const cat = categoryBySlug(params.slug);
  if (!cat) return {};
  return {
    title: `${cat.name} — downloads`,
    description: `Download ${cat.name.toLowerCase()} software for your PC — free and paid titles, honestly labelled. ${cat.blurb} Every download comes directly from the developer.`,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }) {
  const cat = categoryBySlug(params.slug);
  if (!cat) notFound();
  const entries = await getByCategory(cat.slug);

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{cat.name}</h1>
        <p>{cat.blurb}</p>
      </div>
      <section className="shelf" style={{ paddingTop: 22 }}>
        {entries.length ? (
          <CardGrid entries={entries} />
        ) : (
          <p className="empty">
            <strong>No titles on this shelf yet.</strong> We are stocking it —
            every title has to earn its place with an official download from
            its developer before it appears on {SITE_NAME}.
          </p>
        )}
      </section>
    </div>
  );
}
