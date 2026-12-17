import { NextResponse } from "next/server";
import { allowHit, clientKey, RATE_LIMIT_MESSAGE } from "../../../lib/rate-limit";
import { addReview } from "../../../lib/store";
import { cleanText, isHoneypotFilled } from "../../../lib/validate";
import { getSoftwareBySlug } from "../../../lib/software";

// Public endpoint for per-software reviews. Every review is stored as
// PENDING and only appears on the title's page after the owner approves
// it in /admin/reviews — nothing a visitor types is ever published
// unmoderated, and no review is ever seeded by the site itself.
export async function POST(request) {
  if (!allowHit("review", clientKey(request), 5, 60 * 60 * 1000))
    return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const slug = cleanText(body.slug, 120);
  const rating = Number(body.rating);
  const name = cleanText(body.name, 60);
  const comment = cleanText(body.comment, 1000);

  const entry = slug ? await getSoftwareBySlug(slug).catch(() => null) : null;
  if (!entry) return NextResponse.json({ error: "Unknown software." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return NextResponse.json({ error: "Pick a star rating from 1 to 5." }, { status: 400 });
  if (name.length < 1) return NextResponse.json({ error: "Tell us your name." }, { status: 400 });
  if (comment.length < 3) return NextResponse.json({ error: "Add a few words about the software." }, { status: 400 });

  const saved = await addReview({ slug, rating, name, comment });
  return NextResponse.json({ ok: true, id: saved.id, status: saved.status });
}
