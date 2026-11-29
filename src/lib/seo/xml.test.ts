import { describe, expect, it } from "vitest";

import { escapeXml, latestModifiedDate } from "./xml";

describe("escapeXml", () => {
  it("escapes all five predefined XML entities", () => {
    expect(escapeXml(`a & b < c > d "e" 'f'`)).toBe(
      "a &amp; b &lt; c &gt; d &quot;e&quot; &apos;f&apos;",
    );
  });
});

describe("latestModifiedDate", () => {
  it("returns the maximum of updatedAt ?? publishedAt across all items", () => {
    const result = latestModifiedDate([
      { publishedAt: "2026-03-14" },
      { publishedAt: "2026-01-12", updatedAt: "2026-04-01" },
      { publishedAt: "2026-02-18" },
    ]);
    expect(result).toBe("2026-04-01");
  });

  it("returns undefined for empty input", () => {
    expect(latestModifiedDate([])).toBeUndefined();
  });
});
