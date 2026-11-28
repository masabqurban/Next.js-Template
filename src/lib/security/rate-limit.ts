export type RateLimitResult = {
  success: boolean;
  /** Requests left in the current window. */
  remaining: number;
  /** Epoch milliseconds when the oldest counted request leaves the window. */
  reset: number;
};

export interface RateLimiter {
  limit(key: string): Promise<RateLimitResult>;
}

type MemoryRateLimiterOptions = {
  /** Maximum requests allowed per key inside `windowMs`. */
  limit: number;
  windowMs: number;
  /** Injected for tests. */
  now?: () => number;
  /** Maximum number of distinct keys held in memory before LRU eviction. */
  maxKeys?: number;
};

/**
 * Sliding-window rate limiter kept in process memory.
 *
 * Good enough for a single long-running server (Docker, VPS). On serverless,
 * every instance has its own memory and cold starts reset it, so it only
 * raises the cost of abuse. For a hard guarantee, implement `RateLimiter`
 * with a shared store such as Redis (e.g. `@upstash/ratelimit`) and swap it in
 * where the limiter is created; callers don't change.
 */
export function createMemoryRateLimiter({
  limit,
  windowMs,
  now = Date.now,
  maxKeys = 10_000,
}: MemoryRateLimiterOptions): RateLimiter {
  if (maxKeys < 1) {
    throw new RangeError("maxKeys must be at least 1");
  }

  const hits = new Map<string, number[]>();

  function sweep(time: number) {
    for (const [key, timestamps] of hits) {
      if (timestamps.every((t) => time - t >= windowMs)) hits.delete(key);
    }
  }

  return {
    async limit(key) {
      const time = now();
      const existing = hits.get(key);

      if (existing !== undefined) {
        // Refresh insertion order so active keys stay most-recently-used.
        hits.delete(key);
      } else if (hits.size >= maxKeys) {
        sweep(time);
        while (hits.size >= maxKeys) {
          const oldestKey = hits.keys().next().value;
          if (oldestKey === undefined) break;
          hits.delete(oldestKey);
        }
      }

      const recent = (existing ?? []).filter((t) => time - t < windowMs);
      const success = recent.length < limit;
      if (success) recent.push(time);
      hits.set(key, recent);

      return {
        success,
        remaining: Math.max(0, limit - recent.length),
        reset: (recent[0] ?? time) + windowMs,
      };
    },
  };
}
