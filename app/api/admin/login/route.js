import { NextResponse } from "next/server";
import { ADMIN_COOKIE, passwordMatches, sessionToken } from "../../../../lib/admin-auth";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body || !(await passwordMatches(body.password))) {
    return NextResponse.json({ error: "Password did not match." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
