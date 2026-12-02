import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/admin-api";
import { getSubmissions, deleteSubmission } from "../../../../lib/store";

// Admin Inbox: visitor form submissions (requests, reports, reviews of
// the store). Read + delete only — replies happen from the owner's own
// mailbox, using the address the visitor left.
export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ submissions: await getSubmissions() });
}

export async function DELETE(request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const ok = await deleteSubmission(body.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
