import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidSessionToken } from "../../../../lib/admin-auth";
import { getSettings, saveSettings } from "../../../../lib/settings";

async function authed() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return isValidSessionToken(token);
}

export async function GET() {
  if (!(await authed()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(request) {
  if (!(await authed()))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !body.settings)
    return NextResponse.json({ error: "Missing settings." }, { status: 400 });
  const saved = await saveSettings(body.settings);
  return NextResponse.json({ ok: true, settings: saved });
}
