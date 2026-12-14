"use client";

import { useDeferredValue, useMemo, useState } from "react";
import EmptyState from "@/components/illustrations/EmptyState";
import { cn } from "@/lib/utils";
import { BLOG_CATEGORIES, type BlogPost } from "@/lib/blog/types";
import { FeaturedPost, PostRow } from "./PostRow";

export default function BlogExplorer({ posts }: { posts: BlogPost[] }) {
   const [category, setCategory] = useState<string | null>(null);
   const [query, setQuery] = useState("");
   const q = useDeferredValue(query).trim().toLowerCase();

   const categories = useMemo(() => {
      const present = new Map<string, number>();
      posts.forEach((p) => present.set(p.category, (present.get(p.category) ?? 0) + 1));
      const known = BLOG_CATEGORIES.filter((c) => present.has(c));
      const other = [...present.keys()].filter(
         (c) => !(BLOG_CATEGORIES as readonly string[]).includes(c)
      );
      return [...known, ...other].map((c) => ({ name: c, n: present.get(c)! }));
   }, [posts]);

   const filtered = useMemo(
      () =>
         posts.filter((p) => {
            if (category && p.category !== category) return false;
            if (!q) return true;
            return [p.title, p.excerpt, p.category, ...(p.tags ?? [])]
               .join(" ")
               .toLowerCase()
               .includes(q);
         }),
      [posts, category, q]
   );

   const browsing = !category && !q;
   const lead = browsing ? (filtered.find((p) => p.featured) ?? filtered[0]) : undefined;
   const rest = lead ? filtered.filter((p) => p._id !== lead._id) : filtered;

   return (
      <>
         {lead && (
            <div className="mb-20">
               <FeaturedPost
                  post={lead}
                  priority
               />
            </div>
         )}

         <div className="sticky top-16 z-10 -mx-5 mb-2 border-y border-hairline bg-[color-mix(in_srgb,var(--canvas)_88%,transparent)] px-5 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
               <div
                  role="group"
                  aria-label="Filter by category"
                  className="-mx-1 flex gap-1 overflow-x-auto px-1">
                  <Chip
                     active={category === null}
                     onClick={() => setCategory(null)}
                     label="All"
                     count={posts.length}
                  />
                  {categories.map((c) => (
                     <Chip
                        key={c.name}
                        active={category === c.name}
                        onClick={() => setCategory(category === c.name ? null : c.name)}
                        label={c.name}
                        count={c.n}
                     />
                  ))}
               </div>
               <label className="relative block w-full lg:w-72">
                  <span className="sr-only">Search articles</span>
                  <svg
                     viewBox="0 0 16 16"
                     width="14"
                     height="14"
                     aria-hidden="true"
                     className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
                     <circle
                        cx="7"
                        cy="7"
                        r="4.75"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                     />
                     <path
                        d="m10.5 10.5 3 3"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                     />
                  </svg>
                  <input
                     type="search"
                     value={query}
                     onChange={(e) => setQuery(e.target.value)}
                     placeholder="Search articles"
                     className="field h-9 rounded-full py-0 pl-9 text-sm"
                  />
               </label>
            </div>
         </div>

         <p
            className="sr-only"
            aria-live="polite">
            {filtered.length} articles
         </p>

         {filtered.length === 0 ? (
            <EmptyState
               className="mt-8"
               title="No articles match"
               description="Try another keyword, or clear the category filter."
               action={
                  <button
                     type="button"
                     className="btn-secondary"
                     onClick={() => {
                        setQuery("");
                        setCategory(null);
                     }}>
                     Clear filters
                  </button>
               }
            />
         ) : (
            <div>
               {rest.map((post) => (
                  <PostRow
                     key={post._id}
                     post={post}
                  />
               ))}
            </div>
         )}
      </>
   );
}

function Chip({
   active,
   onClick,
   label,
   count,
}: {
   active: boolean;
   onClick: () => void;
   label: string;
   count: number;
}) {
   return (
      <button
         type="button"
         aria-pressed={active}
         onClick={onClick}
         className={cn(
            "inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-[13.5px] font-medium transition-colors duration-150",
            active ? "bg-fg text-canvas" : "text-fg-muted hover:bg-surface-2 hover:text-fg"
         )}>
         {label}
         <span className={cn("tnum font-mono text-[11px]", active ? "opacity-70" : "text-fg-subtle")}>
            {count}
         </span>
      </button>
   );
}
