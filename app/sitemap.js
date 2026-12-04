export const dynamic = "force-dynamic";
import { SITE_URL } from "../lib/site";
import { CATEGORIES } from "../lib/categories";
import { getActiveSoftware } from "../lib/software";
import { GUIDES } from "../lib/guides";
import { COMPARISONS, comparisonSlug } from "../lib/comparisons";

export default async function sitemap() {
  const software = await getActiveSoftware();
  // No lastModified: a uniform generated timestamp is worse than none —
  // omit it until real per-page dates exist.
  const entry = (path, priority, changeFrequency = "monthly") => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  });
  return [
    entry("/", 1.0, "weekly"),
    entry("/all", 0.9, "weekly"),
    ...CATEGORIES.map((c) => entry(`/category/${c.slug}`, 0.8, "weekly")),
    ...software.map((s) => entry(`/software/${s.slug}`, 0.7)),
    entry("/free-games", 0.6, "weekly"),
    entry("/guides", 0.6, "weekly"),
    ...GUIDES.map((g) => entry(`/guides/${g.slug}`, 0.6)),
    entry("/compare", 0.6, "weekly"),
    ...COMPARISONS.map((c) => entry(`/compare/${comparisonSlug(c)}`, 0.6)),
    entry("/report", 0.3),
    entry("/about", 0.5),
    entry("/contact", 0.5),
    entry("/privacy", 0.3),
    entry("/terms", 0.3),
  ];
}
