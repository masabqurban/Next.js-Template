import { z } from "zod";

const DEFAULT_LOCAL_SITE_URL = "http://localhost:3000";

/**
 * Environment variables that are safe to ship to the browser.
 *
 * Each `NEXT_PUBLIC_*` value must be read with a literal `process.env.X`
 * expression so Next.js can inline it at build time. A missing or malformed
 * value fails the build instead of surfacing as a broken page in production.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .url()
    .optional()
    .transform((url) => url?.replace(/\/+$/, "")),
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),
});

type ClientEnvInput = {
  NODE_ENV?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?: string;
  ALLOW_LOCALHOST_SITE_URL?: string;
  CI?: string;
  VERCEL_ENV?: string;
  isBrowser?: boolean;
};

function isLocalhostHostname(url: string): boolean {
  const { hostname } = new URL(url);
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]"
  );
}

/**
 * Validates public environment variables and guards against silently shipping
 * a `localhost` canonical URL in real production deployments.
 */
export function parseClientEnv(input: ClientEnvInput) {
  const parsed = clientEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: input.NEXT_PUBLIC_SITE_URL || undefined,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
      input.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  });

  const siteUrl = parsed.NEXT_PUBLIC_SITE_URL ?? DEFAULT_LOCAL_SITE_URL;

  if (
    !input.isBrowser &&
    input.NODE_ENV === "production" &&
    (!parsed.NEXT_PUBLIC_SITE_URL || isLocalhostHostname(siteUrl)) &&
    input.ALLOW_LOCALHOST_SITE_URL !== "1"
  ) {
    const reason = parsed.NEXT_PUBLIC_SITE_URL
      ? `NEXT_PUBLIC_SITE_URL is set to "${parsed.NEXT_PUBLIC_SITE_URL}"`
      : "NEXT_PUBLIC_SITE_URL is not set";
    const message = `${reason}. Set NEXT_PUBLIC_SITE_URL to your canonical public URL for production deployments (or set ALLOW_LOCALHOST_SITE_URL=1 for local production builds and E2E tests).`;

    if (
      input.VERCEL_ENV === "production" ||
      input.CI === "true" ||
      input.CI === "1"
    ) {
      throw new Error(message);
    }

    console.warn(`[env] ${message}`);
  }

  return {
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
      parsed.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  };
}

export const clientEnv = parseClientEnv({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  ALLOW_LOCALHOST_SITE_URL: process.env.ALLOW_LOCALHOST_SITE_URL,
  CI: process.env.CI,
  VERCEL_ENV: process.env.VERCEL_ENV,
  isBrowser: typeof window !== "undefined",
});
