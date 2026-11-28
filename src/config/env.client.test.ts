import { afterEach, describe, expect, it, vi } from "vitest";

import { parseClientEnv } from "./env.client";

describe("parseClientEnv", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("defaults to localhost in development and test", () => {
    expect(
      parseClientEnv({ NODE_ENV: "development" }).NEXT_PUBLIC_SITE_URL,
    ).toBe("http://localhost:3000");
    expect(parseClientEnv({ NODE_ENV: "test" }).NEXT_PUBLIC_SITE_URL).toBe(
      "http://localhost:3000",
    );
  });

  it("strips trailing slashes from NEXT_PUBLIC_SITE_URL", () => {
    expect(
      parseClientEnv({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://example.com///",
      }).NEXT_PUBLIC_SITE_URL,
    ).toBe("https://example.com");
  });

  it("warns on local production builds without NEXT_PUBLIC_SITE_URL", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const env = parseClientEnv({ NODE_ENV: "production" });

    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
    expect(warn).toHaveBeenCalledOnce();
  });

  it("throws on Vercel production or CI when NEXT_PUBLIC_SITE_URL is missing or localhost", () => {
    expect(() =>
      parseClientEnv({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
      }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);

    expect(() =>
      parseClientEnv({
        NODE_ENV: "production",
        CI: "true",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("allows localhost in production when ALLOW_LOCALHOST_SITE_URL=1", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const env = parseClientEnv({
      NODE_ENV: "production",
      CI: "true",
      ALLOW_LOCALHOST_SITE_URL: "1",
    });

    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
    expect(warn).not.toHaveBeenCalled();
  });
});
