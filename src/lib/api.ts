import "server-only";
import { API_URL } from "./site";
import type { BlogPost } from "./blog/types";

export interface ProjectFeature {
   title: string;
   details: string;
}

export interface Project {
   _id: string;
   name: string;
   image: string[];
   category: string;
   type: string;
   description: string;
   features: ProjectFeature[];
   link?: { server?: string; client?: string; live?: string };
   technologies: string[];
   serial?: number;
   featured?: boolean;
   createdAt?: string;
}

async function get<T>(path: string, revalidate: number, tags: string[]): Promise<T | null> {
   try {
      const res = await fetch(`${API_URL}${path}`, {
         next: { revalidate, tags },
         signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
   } catch {
      // Network failure or API not deployed yet: callers render an empty state.
      return null;
   }
}

/* Projects ------------------------------------------------------------- */

export async function getProjects(): Promise<Project[]> {
   const data = await get<{ projects: Project[] }>("/project", 300, ["projects"]);
   return data?.projects ?? [];
}

export async function getProject(id: string): Promise<Project | null> {
   if (!/^[a-f0-9]{24}$/i.test(id)) return null;
   const data = await get<{ project: Project }>(`/project/${id}`, 300, ["projects"]);
   return data?.project ?? null;
}

/* Blog ----------------------------------------------------------------- */

export async function getPosts(): Promise<BlogPost[]> {
   const data = await get<{ posts: BlogPost[] }>("/blogs", 60, ["blogs"]);
   return data?.posts ?? [];
}

export async function getPost(slug: string): Promise<BlogPost | null> {
   const data = await get<{ post: BlogPost }>(
      `/blogs/slug/${encodeURIComponent(slug)}`,
      60,
      ["blogs", `blog:${slug}`]
   );
   return data?.post ?? null;
}
