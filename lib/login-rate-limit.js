// Brute-force guard for the admin login: after 8 failed attempts from
// one address inside 15 minutes, further attempts are refused for the
// rest of that window. In-memory per server instance — on serverless
// hosting each instance counts separately, so this slows guessing down
// rather than stopping a distributed attack outright.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;
const attempts = globalThis.__loginAttempts || (globalThis.__loginAttempts = new Map());

export function loginClientKey(request) {
  // Prefer x-real-ip: the hosting proxy sets it to the actual client
  // address, while the first x-forwarded-for entry can be supplied by
  // the client itself — trusting it would let a password guesser
  // rotate fake addresses and dodge the lockout. Fall back to
  // x-forwarded-for only when x-real-ip is absent (e.g. local dev).
  const realIp = (request.headers.get("x-real-ip") || "").trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim() || "unknown";
}

export function loginBlocked(key) {
  const now = Date.now();
  const list = (attempts.get(key) || []).filter((t) => now - t < WINDOW_MS);
  attempts.set(key, list);
  return list.length >= MAX_FAILURES;
}

export function recordLoginFailure(key) {
  const list = attempts.get(key) || [];
  list.push(Date.now());
  attempts.set(key, list);
}

export function clearLoginFailures(key) {
  attempts.delete(key);
}
