import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/admin-api";
import { getSubscribers, deleteSubscriber } from "../../../../lib/store";

// Admin Subscribers: the newsletter list. Read + delete; the CSV export
// lives at /api/admin/subscribers/export.
export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ subscribers: await getSubscribers() });
}

export async function DELETE(request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const ok = await deleteSubscriber(body.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
