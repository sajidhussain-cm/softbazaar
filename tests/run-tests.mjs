// SoftBazaar test suite — catalog integrity.
// Run: npm test
// Verifies: unique slugs, valid categories, required fields on every entry,
// license vocabulary, https official download URLs, plausible accent colors,
// and — critically — that every entry's download link PASSED the link
// verification run recorded in catalog-parts/verification.json.
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(root, "lib/catalog-data.json"), "utf8"));
const verification = JSON.parse(readFileSync(path.join(root, "catalog-parts/verification.json"), "utf8"));
const { CATEGORIES } = await import("../lib/categories.js");

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) pass++;
  else { fail++; failures.push(`${name}${detail ? `: ${detail}` : ""}`); }
}

const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
const LICENSES = new Set(["Open Source", "Free", "Free version"]);
const REQUIRED = ["name", "slug", "category", "tagline", "description", "features", "license", "platforms", "developer", "downloadUrl", "accentColor"];

check("catalog has at least 150 entries", catalog.length >= 150, `got ${catalog.length}`);
check("every category has at least 8 entries",
  CATEGORIES.every((c) => catalog.filter((e) => e.category === c.slug).length >= 8));

const seen = new Set();
for (const e of catalog) {
  const id = e.slug || e.name || "?";
  for (const f of REQUIRED) {
    const v = e[f];
    check(`${id} has ${f}`, Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim().length > 0);
  }
  check(`${id} slug unique`, !seen.has(e.slug));
  seen.add(e.slug);
  check(`${id} slug is kebab-case`, /^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug || ""));
  check(`${id} category valid`, categorySlugs.has(e.category));
  check(`${id} license valid`, LICENSES.has(e.license));
  check(`${id} features 3–5`, Array.isArray(e.features) && e.features.length >= 3 && e.features.length <= 5);
  check(`${id} description 2+ sentences`, typeof e.description === "string" && e.description.split(". ").length >= 2);
  check(`${id} accentColor is hex`, /^#[0-9a-fA-F]{6}$/.test(e.accentColor || ""));
  check(`${id} platforms include Windows`, Array.isArray(e.platforms) && e.platforms.includes("Windows"));
  let urlOk = false;
  try { urlOk = new URL(e.downloadUrl).protocol === "https:"; } catch { /* stays false */ }
  check(`${id} downloadUrl is https URL`, urlOk);
  // The legal line, enforced as a test: no known pirate/filelocker hosts.
  const host = (() => { try { return new URL(e.downloadUrl).hostname; } catch { return ""; } })();
  check(`${id} download host is not a filelocker`,
    !/(uptobox|rapidgator|nitroflare|turbobit|mediafire|filehippo|softonic|download\.cnet|uptodown|filehorse|softpedia)/i.test(host), host);
  const v = verification[e.slug];
  check(`${id} link verified`, !!v && v.pass === true, v ? `status ${v.status}` : "missing from verification log");
}

const featured = catalog.filter((e) => e.featured);
check("featured count between 10 and 18", featured.length >= 10 && featured.length <= 18, `got ${featured.length}`);

console.log(`\nSoftBazaar catalog tests: ${pass} passed, ${fail} failed (${catalog.length} entries)`);
if (failures.length) {
  console.log("\nFAILURES (first 40):");
  for (const f of failures.slice(0, 40)) console.log(" -", f);
  process.exit(1);
}
