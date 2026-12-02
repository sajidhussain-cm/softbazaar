// Shared validation for the public visitor forms (contact band, report
// flow, reviews, newsletter). Server-only; every public POST route runs
// its body through these helpers before anything is stored.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanText(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

export function isEmail(value) {
  return EMAIL_RE.test(String(value || "").trim());
}

// A submission is spam-shaped when the hidden honeypot field is filled —
// real visitors never see it. Routes answer such posts with a bland
// success so bots learn nothing.
export function isHoneypotFilled(body) {
  return Boolean(body && typeof body.website === "string" && body.website.trim());
}
