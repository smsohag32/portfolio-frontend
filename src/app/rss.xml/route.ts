import { getPosts } from "@/lib/api";
import { postDate } from "@/lib/blog/types";
import { SITE_URL, site } from "@/lib/site";

export const revalidate = 3600;

function escapeXml(str: string): string {
   return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
}

export async function GET() {
   const posts = await getPosts();

   const items = posts
      .map((post) => {
         const url = `${SITE_URL}/blogs/${post.slug}`;
         const pubDate = new Date(postDate(post)).toUTCString();
         const categories = [post.category, ...(post.tags ?? [])]
            .filter(Boolean)
            .map((c) => `      <category>${escapeXml(c)}</category>`)
            .join("\n");

         return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(site.email)} (${escapeXml(post.author || site.name)})</author>
${categories}
    </item>`;
      })
      .join("\n");

   const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${site.name} — Engineering Blog`)}</title>
    <link>${SITE_URL}/blogs</link>
    <description>${escapeXml(
       "Technical articles by Sohag Sheik on frontend system design, React & Next.js performance, UI/UX architecture, local-first AI apps, and full-stack TypeScript."
    )}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

   return new Response(xml, {
      headers: {
         "Content-Type": "application/rss+xml; charset=utf-8",
         "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
   });
}
