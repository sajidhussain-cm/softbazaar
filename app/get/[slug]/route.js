import { NextResponse } from "next/server";
import { getSoftwareBySlug } from "../../../lib/software";
import { recordDownload } from "../../../lib/store";

// ── The download gateway ───────────────────────────────────────────────
// Every free title's Download button points here (/get/<slug>) instead of
// at the raw external URL, so the download starts from SoftBazaar. The
// gateway looks up the ACTIVE catalog entry and 302-redirects to the
// maker's official download URL — the file itself is still served by the
// developer's own servers; SoftBazaar never hosts or mirrors files.
// Unknown or inactive slugs get a plain 404. Paid titles do not use the
// gateway: their buttons link straight to the maker's official page,
// labelled "Get from official site" (see components/SoftwareCard.js).
export async function GET(request, { params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) {
    return new NextResponse("Not found", { status: 404 });
  }
  // Count the download for the owner's dashboard (top downloads). Strictly
  // best-effort: a counting failure must never delay or break the redirect.
  try {
    await recordDownload(entry.slug);
  } catch {
    /* the redirect matters, the count does not */
  }
  return NextResponse.redirect(entry.downloadUrl, { status: 302 });
}
