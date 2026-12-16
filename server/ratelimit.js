// In-memory token-bucket rate limiter keyed by client IP + route group.
export function createLimiter({ capacity, refillPerSec }) {
  const buckets = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets) if (now - b.t > 10 * 60_000) buckets.delete(k);
  }, 60_000).unref();
  return function take(key, cost = 1) {
    const now = Date.now();
    const b = buckets.get(key) || { tokens: capacity, t: now };
    b.tokens = Math.min(capacity, b.tokens + ((now - b.t) / 1000) * refillPerSec);
    b.t = now;
    const ok = b.tokens >= cost;
    if (ok) b.tokens -= cost;
    buckets.set(key, b);
    return { ok, retryAfter: ok ? 0 : Math.ceil((cost - b.tokens) / refillPerSec) };
  };
}
