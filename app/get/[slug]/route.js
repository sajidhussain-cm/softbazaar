import { NextResponse } from "next/server";
import { getSoftwareBySlug } from "../../../lib/software";
import { recordDownload } from "../../../lib/store";
import { allowHit, clientKey } from "../../../lib/rate-limit";

// ── The download gateway ───────────────────────────────────────────────
// Every title's action button points here (/get/<slug>) instead of at
// the raw external URL, so the download starts from SoftBazaar. The
// gateway looks up the ACTIVE catalog entry and 302-redirects to the
// maker's official download URL — the file itself is still served by
// the developer's own servers; SoftBazaar never hosts or mirrors files.
// Unknown or inactive slugs get a plain 404.
//
// Affiliate links (commission setup, 2026-12-04): if an entry one day
// carries an `affiliateUrl`, the gateway redirects there instead —
// that is the single place affiliate links would ever take effect.
// No entry ships with an affiliateUrl today, so every redirect below
// is the official URL, exactly as before.
export async function GET(request, { params }) {
  const entry = await getSoftwareBySlug(params.slug);
  if (!entry) {
    return new NextResponse("Not found", { status: 404 });
  }
  // Count the download for the owner's dashboard (top downloads). Strictly
  // best-effort: a counting failure must never delay or break the redirect.
  // Count at most once per visitor per title every 10 minutes, so
  // refresh-spam cannot inflate the numbers. The redirect itself is
  // never blocked — only the counting is rate-limited.
  try {
    if (allowHit("download-count", `${clientKey(request)}:${entry.slug}`, 1, 10 * 60 * 1000))
      await recordDownload(entry.slug);
  } catch {
    /* the redirect matters, the count does not */
  }
  const target =
    entry.affiliateUrl && /^https:\/\//.test(entry.affiliateUrl)
      ? entry.affiliateUrl
      : entry.downloadUrl;
  return NextResponse.redirect(target, { status: 302 });
}
