import { NextResponse } from "next/server";
import { isAdmin } from "../../../../../lib/admin-api";
import { getSubscribers } from "../../../../../lib/store";

// CSV export of the newsletter list, for importing into whichever mail
// service the owner connects later.

// Spreadsheet formula-injection guard: a cell starting with =, +, - or
// @ (optionally after whitespace, which spreadsheets trim) is treated
// as a formula when the file is opened in Excel/Sheets, so prefix it
// with a single quote to force plain text. Normal addresses and dates
// pass through untouched. Fields containing a comma, quote or newline
// are quoted per CSV rules so one record can never split into extra
// rows or columns.
function csvCell(value) {
  let cell = String(value ?? "");
  if (/^\s*[=+\-@]/.test(cell)) cell = `'${cell}`;
  if (/[",\r\n]/.test(cell)) cell = `"${cell.replace(/"/g, '""')}"`;
  return cell;
}

export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const list = await getSubscribers();
  const rows = ["email,subscribed_at"];
  for (const s of list) rows.push(`${csvCell(s.email)},${csvCell(s.createdAt)}`);
  return new NextResponse(rows.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="softbazaar-subscribers.csv"',
    },
  });
}
