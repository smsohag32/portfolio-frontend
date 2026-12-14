"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pin } from "lucide-react";
import { toast } from "sonner";
import {
   apiErrorMessage,
   isAuthError,
   useDeleteBlogMutation,
   useGetAdminBlogsQuery,
   useSetBlogStatusMutation,
   useUpdateBlogMutation,
} from "@/redux-store/features/blog-api";
import { formatDate, type BlogPost } from "@/lib/blog/types";
import { cn } from "@/lib/utils";
import EmptyState from "@/components/illustrations/EmptyState";
import { VectorCover } from "@/components/blog/covers";
import ConfirmDialog from "./ConfirmDialog";

type Filter = "all" | "published" | "draft";

export default function BlogTable() {
   const { data: posts = [], isLoading, error, refetch } = useGetAdminBlogsQuery();
   const [setStatus] = useSetBlogStatusMutation();
   const [updateBlog] = useUpdateBlogMutation();
   const [deleteBlog, { isLoading: deleting }] = useDeleteBlogMutation();
   const [filter, setFilter] = useState<Filter>("all");
   const [query, setQuery] = useState("");
   const [toDelete, setToDelete] = useState<BlogPost | null>(null);

   const counts = useMemo(
      () => ({
         all: posts.length,
         published: posts.filter((p) => p.status === "published").length,
         draft: posts.filter((p) => p.status === "draft").length,
      }),
      [posts]
   );

   const rows = useMemo(() => {
      const q = query.trim().toLowerCase();
      return posts.filter(
         (p) =>
            (filter === "all" || p.status === filter) &&
            (!q || `${p.title} ${p.slug} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(q))
      );
   }, [posts, filter, query]);

   const run = async (promise: Promise<unknown>, success: string) => {
      try {
         await promise;
         toast.success(success);
      } catch (e) {
         toast.error(apiErrorMessage(e));
      }
   };

   const toggleStatus = (p: BlogPost) =>
      run(
         setStatus({ id: p._id, status: p.status === "published" ? "draft" : "published" }).unwrap(),
         p.status === "published" ? "Moved to drafts" : "Published"
      );

   const toggleFeatured = (p: BlogPost) =>
      run(
         updateBlog({ id: p._id, body: { featured: !p.featured } }).unwrap(),
         p.featured ? "Removed from featured" : "Marked as featured"
      );

   const confirmDelete = async () => {
      if (!toDelete) return;
      await run(deleteBlog(toDelete._id).unwrap(), "Post deleted");
      setToDelete(null);
   };

   return (
      <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-10">
         <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
               <p className="kicker">Content</p>
               <h1 className="mt-2 text-[1.875rem] font-semibold tracking-[-0.03em] text-fg">Blog posts</h1>
            </div>
            <Link
               href="/admin/blogs/new"
               className="btn-primary">
               New post
            </Link>
         </div>

         <div className="mt-8 flex flex-col gap-3 border-y border-hairline py-3 sm:flex-row sm:items-center sm:justify-between">
            <div
               role="group"
               aria-label="Filter by status"
               className="flex gap-1">
               {(["all", "published", "draft"] as const).map((f) => (
                  <button
                     key={f}
                     type="button"
                     aria-pressed={filter === f}
                     onClick={() => setFilter(f)}
                     className={cn(
                        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13.5px] font-medium capitalize transition-colors",
                        filter === f ? "bg-fg text-canvas" : "text-fg-muted hover:bg-surface-2 hover:text-fg"
                     )}>
                     {f === "draft" ? "Drafts" : f}
                     <span className="tnum font-mono text-[11px] opacity-70">{counts[f]}</span>
                  </button>
               ))}
            </div>
            <input
               type="search"
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               placeholder="Search title, slug, tag"
               aria-label="Search posts"
               className="field h-9 w-full rounded-full py-0 text-sm sm:w-72"
            />
         </div>

         {isLoading ? (
            <div className="mt-2 divide-y divide-hairline">
               {Array.from({ length: 5 }, (_, i) => (
                  <div
                     key={i}
                     className="flex h-[76px] items-center gap-4">
                     <div className="h-11 w-[70px] animate-pulse rounded-md bg-surface-2" />
                     <div className="h-4 w-1/3 animate-pulse rounded bg-surface-2" />
                  </div>
               ))}
            </div>
         ) : error ? (
            <EmptyState
               className="mt-8"
               title={isAuthError(error) ? "Session expired" : "Couldn't load posts"}
               description={apiErrorMessage(error)}
               action={
                  isAuthError(error) ? (
                     <Link
                        href="/sohag/login?next=/admin/blogs"
                        className="btn-primary">
                        Sign in
                     </Link>
                  ) : (
                     <button
                        type="button"
                        onClick={() => refetch()}
                        className="btn-secondary">
                        Retry
                     </button>
                  )
               }
            />
         ) : rows.length === 0 ? (
            <EmptyState
               className="mt-8"
               title={posts.length ? "No posts match" : "No posts yet"}
               description={posts.length ? "Try another filter or search." : "Write the first one."}
               action={
                  !posts.length && (
                     <Link
                        href="/admin/blogs/new"
                        className="btn-primary">
                        New post
                     </Link>
                  )
               }
            />
         ) : (
            <ul className="divide-y divide-hairline border-b border-hairline">
               {rows.map((p) => (
                  <li
                     key={p._id}
                     className="group grid grid-cols-[70px_1fr_auto] items-center gap-4 py-3.5 lg:grid-cols-[70px_1fr_9rem_7rem_auto]">
                     <Link
                        href={`/admin/blogs/${p._id}`}
                        className="relative block aspect-[16/10] overflow-hidden rounded-md border border-hairline">
                        {p.cover?.kind === "image" && p.cover.url ? (
                           // eslint-disable-next-line @next/next/no-img-element
                           <img
                              src={p.cover.url}
                              alt=""
                              width={70}
                              height={44}
                              loading="lazy"
                              className="h-full w-full object-cover"
                           />
                        ) : (
                           <VectorCover id={p.cover?.vector} />
                        )}
                     </Link>

                     <div className="min-w-0">
                        <Link
                           href={`/admin/blogs/${p._id}`}
                           className="block truncate text-[15px] font-medium tracking-[-0.01em] text-fg hover:text-signal">
                           {p.title}
                        </Link>
                        <p className="meta mt-0.5 truncate">
                           /{p.slug} · {p.category} · {p.readingTime} min
                        </p>
                     </div>

                     <div className="hidden items-center gap-2 lg:flex">
                        <StatusPill status={p.status} />
                        {p.featured && (
                           <span className="meta inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal-soft px-2 py-0.5 text-[11px] text-signal">
                              <Pin className="h-3 w-3" />
                              Pinned
                           </span>
                        )}
                     </div>

                     <time
                        className="meta hidden lg:block"
                        dateTime={p.updatedAt}>
                        {formatDate(p.updatedAt)}
                     </time>

                     <div className="flex items-center gap-1 opacity-100 transition-opacity lg:opacity-60 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                        <RowButton onClick={() => toggleStatus(p)}>
                           {p.status === "published" ? "Unpublish" : "Publish"}
                        </RowButton>
                        <RowButton
                           onClick={() => toggleFeatured(p)}
                           className={cn(
                              "hidden gap-1 sm:inline-flex",
                              p.featured && "text-signal"
                           )}>
                           <Pin className="h-3.5 w-3.5" />
                           {p.featured ? "Pinned" : "Pin"}
                        </RowButton>
                        {p.status === "published" && (
                           <Link
                              href={`/blogs/${p.slug}`}
                              target="_blank"
                              className="btn-ghost hidden h-8 px-2.5 text-[13px] sm:inline-flex">
                              View ↗
                           </Link>
                        )}
                        <RowButton
                           onClick={() => setToDelete(p)}
                           className="hover:text-destructive">
                           Delete
                        </RowButton>
                     </div>
                  </li>
               ))}
            </ul>
         )}

         <ConfirmDialog
            open={Boolean(toDelete)}
            onOpenChange={(o) => !o && setToDelete(null)}
            title="Delete this post?"
            description={`“${toDelete?.title ?? ""}” will be removed permanently. This can't be undone.`}
            busy={deleting}
            onConfirm={confirmDelete}
         />
      </div>
   );
}

export function StatusPill({ status }: { status: BlogPost["status"] }) {
   return (
      <span
         className={cn(
            "inline-flex h-6 items-center gap-1.5 rounded-full border px-2 font-mono text-[11.5px]",
            status === "published" ? "border-hairline-strong text-fg" : "border-dashed border-hairline-strong text-fg-subtle"
         )}>
         <span className={cn("h-1.5 w-1.5 rounded-full", status === "published" ? "bg-signal" : "bg-fg-subtle")} />
         {status === "published" ? "Published" : "Draft"}
      </span>
   );
}

function RowButton({
   children,
   onClick,
   className,
}: {
   children: React.ReactNode;
   onClick: () => void;
   className?: string;
}) {
   return (
      <button
         type="button"
         onClick={onClick}
         className={cn("btn-ghost h-8 px-2.5 text-[13px]", className)}>
         {children}
      </button>
   );
}
