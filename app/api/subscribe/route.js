import { NextResponse } from "next/server";
import { allowHit, clientKey, RATE_LIMIT_MESSAGE } from "../../../lib/rate-limit";
import { addSubscriber } from "../../../lib/store";
import { cleanText, isEmail, isHoneypotFilled } from "../../../lib/validate";

// Public endpoint for the newsletter signup. The list itself is the
// asset: addresses are stored for the owner (see /admin/subscribers,
// with CSV export). No mail is sent from the site — there is no sending
// account connected, and the signup copy says exactly that the owner
// writes about once a week.
export async function POST(request) {
  if (!allowHit("subscribe", clientKey(request), 5, 60 * 60 * 1000))
    return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const email = cleanText(body.email, 120);
  if (!isEmail(email))
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });

  const { dupe } = await addSubscriber(email);
  return NextResponse.json({ ok: true, alreadySubscribed: dupe });
}
