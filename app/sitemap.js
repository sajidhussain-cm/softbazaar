export const dynamic = "force-dynamic";
import { SITE_URL } from "../lib/site";
import { CATEGORIES } from "../lib/categories";
import { ANDROID_CATEGORIES } from "../lib/android-categories";
import { ANDROID_GAME_CATEGORIES, PC_GAME_CATEGORIES } from "../lib/game-categories";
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
    // PC categories only — /category/android-apps is a redirect to the
    // Android storefront, not a page (platform split, 2026-12-04). The
    // games categories are redirects the same way (games, 2026-12-04);
    // the games storefronts and their genre pages are listed instead.
    ...CATEGORIES.filter(
      (c) => !["android-apps", "pc-games", "android-games"].includes(c.slug)
    ).map((c) => entry(`/category/${c.slug}`, 0.8, "weekly")),
    entry("/android", 0.9, "weekly"),
    ...ANDROID_CATEGORIES.map((c) =>
      entry(`/android/category/${c.slug}`, 0.8, "weekly")
    ),
    entry("/games", 0.9, "weekly"),
    ...PC_GAME_CATEGORIES.map((c) =>
      entry(`/games/category/${c.slug}`, 0.8, "weekly")
    ),
    entry("/android/games", 0.9, "weekly"),
    ...ANDROID_GAME_CATEGORIES.map((c) =>
      entry(`/android/games/category/${c.slug}`, 0.8, "weekly")
    ),
    ...software.map((s) => entry(`/software/${s.slug}`, 0.7)),
    entry("/free-games", 0.6, "weekly"),
    entry("/deals", 0.7, "daily"),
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
