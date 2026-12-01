export const dynamic = "force-dynamic";
import { SITE_URL } from "../lib/site";
import { CATEGORIES } from "../lib/categories";
import { getActiveSoftware } from "../lib/software";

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
    ...CATEGORIES.map((c) => entry(`/category/${c.slug}`, 0.8, "weekly")),
    ...software.map((s) => entry(`/software/${s.slug}`, 0.7)),
    entry("/about", 0.5),
    entry("/contact", 0.5),
    entry("/privacy", 0.3),
    entry("/terms", 0.3),
  ];
}
