import { NextResponse } from "next/server";
import { allowHit, clientKey, RATE_LIMIT_MESSAGE } from "../../../lib/rate-limit";
import { addSubmission } from "../../../lib/store";
import { cleanText, isEmail, isHoneypotFilled } from "../../../lib/validate";
import { getSoftwareBySlug } from "../../../lib/software";

// Public endpoint for the contact band and the per-software report flow.
// Types: "request" (ask for a title), "report" (something is wrong),
// "review" (a general note about the store or a title). Submissions land
// in the admin Inbox — nothing is emailed anywhere.
const TYPES = new Set(["request", "report", "review"]);

export async function POST(request) {
  if (!allowHit("submit", clientKey(request), 5, 60 * 60 * 1000))
    return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const type = TYPES.has(body.type) ? body.type : null;
  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 120);
  const message = cleanText(body.message, 2000);
  let software = cleanText(body.software, 120);

  if (!type) return NextResponse.json({ error: "Pick what this is about." }, { status: 400 });
  if (name.length < 1) return NextResponse.json({ error: "Tell us your name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  if (message.length < 5) return NextResponse.json({ error: "Add a few words so we know what you need." }, { status: 400 });

  // A report tied to a catalog slug resolves to the title's real name, so
  // the Inbox reads "VLC Media Player" rather than a raw slug.
  if (software) {
    const entry = await getSoftwareBySlug(software).catch(() => null);
    if (entry) software = entry.name;
  }

  const saved = await addSubmission({ type, name, email, software, message });
  return NextResponse.json({ ok: true, id: saved.id });
}
