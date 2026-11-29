import { siteConfig } from "@/config/site";
import { getPosts } from "@/features/blog/server";
import { escapeXml, latestModifiedDate } from "@/lib/seo/xml";

/** RSS 2.0 feed of blog posts. Prerendered, and refreshed with the posts cache tag. */
export async function GET() {
  const posts = await getPosts();
  // The newest post date, not the build time: the feed only changes when posts do.
  const lastBuildDate = latestModifiedDate(posts);

  const items = posts
    .map((post) => {
      const url = escapeXml(`${siteConfig.url}/blog/${post.slug}`);
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${escapeXml(new Date(post.publishedAt).toUTCString())}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const blogUrl = escapeXml(`${siteConfig.url}/blog`);
  const feedUrl = escapeXml(`${siteConfig.url}/rss.xml`);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${siteConfig.name} blog`)}</title>
    <link>${blogUrl}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>${escapeXml(siteConfig.language)}</language>
${lastBuildDate ? `    <lastBuildDate>${escapeXml(new Date(lastBuildDate).toUTCString())}</lastBuildDate>\n` : ""}    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
