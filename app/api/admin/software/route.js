import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidSessionToken } from "../../../../lib/admin-auth";
import { getCatalog, saveCatalog } from "../../../../lib/software";
import { CATEGORIES } from "../../../../lib/categories";

async function authed() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return isValidSessionToken(token);
}

const LICENSES = new Set(["Open Source", "Free", "Free version", "Paid", "Paid · Free Trial"]);
const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug));

function validate(entries) {
  if (!Array.isArray(entries)) return "Catalog must be a list.";
  const slugs = new Set();
  for (const e of entries) {
    if (!e || typeof e !== "object") return "Every entry must be an object.";
    for (const f of ["name", "slug", "category", "downloadUrl"]) {
      if (!e[f] || typeof e[f] !== "string") return `An entry is missing its ${f}.`;
    }
    if (slugs.has(e.slug)) return `Duplicate slug: ${e.slug}`;
    slugs.add(e.slug);
    if (!CATEGORY_SLUGS.has(e.category)) return `${e.name}: unknown category “${e.category}”.`;
    if (!LICENSES.has(e.license)) return `${e.name}: license must be Open Source, Free, Free version, Paid, or Paid · Free Trial.`;
    let url;
    try { url = new URL(e.downloadUrl); } catch { return `${e.name}: download URL is not a valid URL.`; }
    if (url.protocol !== "https:") return `${e.name}: download URL must be https.`;
  }
  return null;
}

export async function GET() {
  if (!(await authed()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ software: await getCatalog() });
}

export async function PUT(request) {
  if (!(await authed()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !("software" in body))
    return NextResponse.json({ error: "Missing software list." }, { status: 400 });
  const error = validate(body.software);
  if (error) return NextResponse.json({ error }, { status: 400 });
  const saved = await saveCatalog(body.software);
  return NextResponse.json({ ok: true, software: saved });
}
