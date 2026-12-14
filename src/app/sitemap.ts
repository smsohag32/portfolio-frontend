import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
   const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
   const now = new Date();

   const staticRoutes: MetadataRoute.Sitemap = [
      { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
      { url: `${SITE_URL}/portfolio`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
      { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
      { url: `${SITE_URL}/experience`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
      { url: `${SITE_URL}/blogs`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
      { url: `${SITE_URL}/playground/api-client`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
      { url: `${SITE_URL}/playground/json-schema`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/playground/jwt`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/playground/regex`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/playground/codec`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
      { url: `${SITE_URL}/contact-me`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
   ];

   const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
      url: `${SITE_URL}/portfolio/${project._id}`,
      lastModified: project.createdAt ? new Date(project.createdAt) : now,
      changeFrequency: "monthly",
      priority: 0.8,
   }));

   const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${SITE_URL}/blogs/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt || post.createdAt || now),
      changeFrequency: "monthly",
      priority: 0.8,
   }));

   return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
