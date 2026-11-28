import { describe, expect, it } from "vitest";

import { getClientIp, safeCompare } from "./request";

describe("getClientIp", () => {
  it("ignores proxy headers by default and returns null", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.7, 10.0.0.1",
      "x-real-ip": "198.51.100.2",
      "cf-connecting-ip": "198.51.100.3",
      "x-vercel-forwarded-for": "198.51.100.4",
    });
    expect(getClientIp(headers)).toBeNull();
    expect(getClientIp(headers, { trustProxy: false })).toBeNull();
  });

  it("extracts client IP from trusted proxy headers when enabled", () => {
    expect(
      getClientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }), {
        trustProxy: true,
      }),
    ).toBe("203.0.113.7");

    expect(
      getClientIp(new Headers({ "x-real-ip": "198.51.100.2" }), {
        trustProxy: true,
      }),
    ).toBe("198.51.100.2");

    expect(
      getClientIp(new Headers({ "cf-connecting-ip": "2001:db8::1" }), {
        trustProxy: true,
      }),
    ).toBe("2001:db8::1");

    expect(
      getClientIp(
        new Headers({
          "x-vercel-forwarded-for": "198.51.100.9",
          "x-forwarded-for": "203.0.113.7",
        }),
        { trustProxy: true },
      ),
    ).toBe("198.51.100.9");
  });

  it("returns null for missing or invalid IP values even when trustProxy is true", () => {
    expect(getClientIp(new Headers(), { trustProxy: true })).toBeNull();
    expect(
      getClientIp(new Headers({ "x-forwarded-for": "not-an-ip" }), {
        trustProxy: true,
      }),
    ).toBeNull();
  });
});

describe("safeCompare", () => {
  it("matches equal strings only", () => {
    expect(safeCompare("secret-value", "secret-value")).toBe(true);
    expect(safeCompare("secret-value", "secret-valuX")).toBe(false);
    expect(safeCompare("short", "secret-value")).toBe(false);
  });
});
