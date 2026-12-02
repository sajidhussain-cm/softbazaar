import { NextResponse } from "next/server";
import { getActiveSoftware } from "../../../lib/software";
import { categoryBySlug } from "../../../lib/categories";

// Slim search index for the suggestion dropdown: just what a suggestion
// row needs (name, slug, category label, icon, accent colour). Fetched
// once by the search box and filtered on the client.
export async function GET() {
  const all = await getActiveSoftware();
  const index = all.map((e) => ({
    slug: e.slug,
    name: e.name,
    category: categoryBySlug(e.category)?.name || "",
    categorySlug: e.category,
    icon: e.icon || null,
    accentColor: e.accentColor || "#171512",
  }));
  return NextResponse.json(
    { index },
    { headers: { "Cache-Control": "public, max-age=300" } }
  );
}
