import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetPosts = vi.fn();

vi.mock("@/features/blog/server", () => ({
  getPosts: () => mockGetPosts(),
}));

vi.mock("@/config/site", () => ({
  siteConfig: {
    url: "https://example.com?src=sitemap&v=1",
  },
}));

describe("sitemap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("escapes XML characters in URLs and sets /blog lastModified to the max post date", async () => {
    mockGetPosts.mockResolvedValue([
      {
        slug: "first-in-list",
        publishedAt: "2026-03-14",
      },
      {
        slug: "updated-later&more",
        publishedAt: "2026-01-12",
        updatedAt: "2026-04-05",
      },
    ]);

    const { default: sitemap } = await import("./sitemap");
    const entries = await sitemap();

    const blogIndex = entries.find((entry) => entry.url.endsWith("/blog"));
    expect(blogIndex?.url).toBe("https://example.com?src=sitemap&amp;v=1/blog");
    expect(blogIndex?.lastModified).toBe("2026-04-05");

    const updatedPost = entries.find((entry) =>
      entry.url.includes("updated-later"),
    );
    expect(updatedPost?.url).toBe(
      "https://example.com?src=sitemap&amp;v=1/blog/updated-later&amp;more",
    );
  });
});
