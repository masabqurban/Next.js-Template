import "server-only";

import { z } from "zod";

/** Server-only environment variables. Importing this from a Client Component fails the build. */
const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  /** Bearer token for `POST /api/revalidate`. Unset = endpoint disabled. */
  REVALIDATE_SECRET: z.string().min(16).optional(),
  /**
   * Trust reverse-proxy IP headers (`x-forwarded-for`, `x-real-ip`, etc.).
   * Enable only when running behind a proxy that overwrites them.
   */
  TRUST_PROXY: z
    .enum(["true", "false", "1", "0"])
    .default("false")
    .transform((value) => value === "true" || value === "1"),
});

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  REVALIDATE_SECRET: process.env.REVALIDATE_SECRET || undefined,
  TRUST_PROXY: process.env.TRUST_PROXY || undefined,
});
