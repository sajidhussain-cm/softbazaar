import { NextResponse } from "next/server";
import { isAdmin } from "../../../../../lib/admin-api";
import { getSubscribers } from "../../../../../lib/store";

// CSV export of the newsletter list, for importing into whichever mail
// service the owner connects later.
export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const list = await getSubscribers();
  const rows = ["email,subscribed_at"];
  for (const s of list) rows.push(`${s.email},${s.createdAt}`);
  return new NextResponse(rows.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="softbazaar-subscribers.csv"',
    },
  });
}
