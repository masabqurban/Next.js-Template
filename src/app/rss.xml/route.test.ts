import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetPosts = vi.fn();

vi.mock("@/features/blog/server", () => ({
  getPosts: () => mockGetPosts(),
}));

vi.mock("@/config/site", () => ({
  siteConfig: {
    name: "Acme & Co",
    description: "News <Updates> & Guides",
    url: "https://example.com?a=1&b=2",
    language: "en-US&test",
  },
}));

describe("GET /rss.xml", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("escapes interpolated XML fields and uses the latest updatedAt/publishedAt for lastBuildDate", async () => {
    mockGetPosts.mockResolvedValue([
      {
        slug: "newest-published",
        title: "Newest & Best",
        excerpt: "Summary <1>",
        publishedAt: "2026-03-14",
        tags: ["guide & tips"],
        readingTime: 2,
        author: { name: "Alex", role: "Engineer" },
      },
      {
        slug: "older-but-updated&special",
        title: "Older Post",
        excerpt: "Updated later",
        publishedAt: "2026-01-12",
        updatedAt: "2026-04-02",
        tags: ["news"],
        readingTime: 3,
        author: { name: "Jane", role: "Lead" },
      },
    ]);

    const { GET } = await import("./route");
    const response = await GET();
    const xml = await response.text();

    expect(response.headers.get("content-type")).toContain(
      "application/rss+xml",
    );
    expect(xml).toContain("<title>Acme &amp; Co blog</title>");
    expect(xml).toContain("<link>https://example.com?a=1&amp;b=2/blog</link>");
    expect(xml).toContain(
      "<description>News &lt;Updates&gt; &amp; Guides</description>",
    );
    expect(xml).toContain("<language>en-US&amp;test</language>");
    expect(xml).toContain(
      '<atom:link href="https://example.com?a=1&amp;b=2/rss.xml" rel="self" type="application/rss+xml"/>',
    );
    expect(xml).toContain(
      "<link>https://example.com?a=1&amp;b=2/blog/older-but-updated&amp;special</link>",
    );
    expect(xml).toContain(
      `<lastBuildDate>${new Date("2026-04-02").toUTCString()}</lastBuildDate>`,
    );
  });
});
