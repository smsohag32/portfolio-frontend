export const VECTOR_COVERS = [
   "dashboard-grid",
   "perf-waterfall",
   "cache-graph",
   "motion-curve",
   "socket-flow",
   "blueprint",
   "layers",
] as const;

export type VectorCoverId = (typeof VECTOR_COVERS)[number];

export interface BlogCover {
   kind: "vector" | "image";
   vector?: VectorCoverId;
   url?: string;
   alt?: string;
}

export type BlogStatus = "draft" | "published";

export interface BlogPost {
   _id: string;
   title: string;
   slug: string;
   excerpt: string;
   /** Markdown. Omitted from list responses. */
   content?: string;
   category: string;
   tags: string[];
   cover: BlogCover;
   readingTime: number;
   status: BlogStatus;
   featured: boolean;
   author: string;
   publishedAt?: string | null;
   createdAt: string;
   updatedAt: string;
}

export const BLOG_CATEGORIES = [
   "Architecture",
   "Performance",
   "React",
   "CSS & UX",
   "Full-Stack",
] as const;

const WORDS_PER_MINUTE = 225;

/** Mirrors the server: strips code fences' syntax noise but counts code words. */
export function readingTimeOf(markdown: string): number {
   const words = markdown
      .replace(/```[a-z]*\n?/gi, " ")
      .replace(/[#>*_`~\-|[\]()!]/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
   return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function slugify(input: string): string {
   return input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s-]+/g, "-")
      .slice(0, 80)
      .replace(/-+$/, "");
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
   day: "2-digit",
   month: "short",
   year: "numeric",
   timeZone: "UTC",
});

/** "14 Dec 2026", stable on server and client (UTC). */
export function formatDate(iso?: string | null): string {
   if (!iso) return "—";
   const d = new Date(iso);
   return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

export function postDate(post: Pick<BlogPost, "publishedAt" | "createdAt">) {
   return post.publishedAt || post.createdAt;
}
