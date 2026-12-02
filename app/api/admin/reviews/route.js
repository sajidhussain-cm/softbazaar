import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/admin-api";
import { getReviews, setReviewStatus, deleteReview } from "../../../../lib/store";

// Admin Reviews: moderation queue for per-software reviews. Approving
// publishes the review on the title's page; rejecting keeps it out of
// sight; deleting removes it entirely.
const STATUSES = new Set(["approved", "rejected", "pending"]);

export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ reviews: await getReviews() });
}

export async function PATCH(request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id || !STATUSES.has(body.status))
    return NextResponse.json({ error: "Missing id or bad status." }, { status: 400 });
  const ok = await setReviewStatus(body.id, body.status);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const ok = await deleteReview(body.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
