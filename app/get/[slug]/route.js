import { NextResponse } from "next/server";
import { getSoftwareBySlug } from "../../../lib/software";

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
  return NextResponse.redirect(entry.downloadUrl, { status: 302 });
}
