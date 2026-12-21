// In-memory rate limiting for the public endpoints (reviews, inbox
// submissions, newsletter signup) and for download counting on the
// /get gateway. Per server instance — on serverless hosting each
// instance counts separately, so this blunts spam floods rather than
// stopping a distributed attack outright. No external service, no
// extra cost, and legitimate visitors never come near these limits.
const buckets = globalThis.__rateBuckets || (globalThis.__rateBuckets = new Map());

export function clientKey(request) {
  // Prefer x-real-ip: the hosting proxy sets it to the actual client
  // address, while the first x-forwarded-for entry can be supplied by
  // the client itself — trusting it would let a spammer rotate fake
  // addresses and dodge the limit. Fall back to x-forwarded-for only
  // when x-real-ip is absent (e.g. local development).
  const realIp = (request.headers.get("x-real-ip") || "").trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim() || "unknown";
}

// Returns true when this hit is allowed (and records it), false when
// the caller has used up `limit` hits inside `windowMs`.
export function allowHit(bucket, key, limit, windowMs) {
  const now = Date.now();
  const id = `${bucket}:${key}`;
  const list = (buckets.get(id) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    buckets.set(id, list);
    return false;
  }
  list.push(now);
  buckets.set(id, list);
  // Opportunistic cleanup so the map cannot grow without bound.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
    }
  }
  return true;
}

export const RATE_LIMIT_MESSAGE =
  "Too many requests just now. Please wait a little and try again.";
