import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

import { serverEnv } from "@/config/env.server";

export type GetClientIpOptions = {
  /**
   * Trust proxy forwarding headers (`x-vercel-forwarded-for`, `cf-connecting-ip`,
   * `x-real-ip`, `x-forwarded-for`). Defaults to `serverEnv.TRUST_PROXY`.
   */
  trustProxy?: boolean;
};

function parseValidIp(value: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return isIP(trimmed) !== 0 ? trimmed : null;
}

/**
 * Best-effort client IP. Proxy headers are ignored unless `trustProxy` (or
 * `TRUST_PROXY=true`) is enabled, because an unproxied server cannot stop
 * clients from spoofing them. Returns `null` when no trusted IP is available
 * so callers do not collapse unrelated visitors into one shared bucket.
 */
export function getClientIp(
  headers: Headers,
  options?: GetClientIpOptions,
): string | null {
  const trustProxy = options?.trustProxy ?? serverEnv.TRUST_PROXY;
  if (!trustProxy) return null;

  const directHeaders = [
    "x-vercel-forwarded-for",
    "cf-connecting-ip",
    "x-real-ip",
  ];
  for (const name of directHeaders) {
    const candidate = headers.get(name)?.split(",")[0] ?? null;
    const ip = parseValidIp(candidate);
    if (ip) return ip;
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0] ?? null;
    const ip = parseValidIp(first);
    if (ip) return ip;
  }

  return null;
}

/** Constant-time string comparison, so response timing can't leak a secret. */
export function safeCompare(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
