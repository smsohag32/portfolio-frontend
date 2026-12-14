import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const AI_SEARCH_BOTS = [
   "GPTBot",
   "OAI-SearchBot",
   "ChatGPT-User",
   "PerplexityBot",
   "ClaudeBot",
   "Claude-Web",
   "Google-Extended",
   "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
   return {
      rules: [
         {
            userAgent: "*",
            allow: ["/", "/api/og"],
            disallow: ["/dashboard/", "/authentication/"],
         },
         ...AI_SEARCH_BOTS.map((userAgent) => ({
            userAgent,
            allow: ["/", "/llms.txt", "/rss.xml", "/api/og"],
            disallow: ["/dashboard/", "/authentication/"],
         })),
      ],
      sitemap: `${SITE_URL}/sitemap.xml`,
      host: SITE_URL,
   };
}
