import Link from "next/link";
import BlogCover from "@/components/blog/BlogCover";
import PostMeta from "@/components/blog/PostMeta";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/lib/blog/types";

/** Large split row for the lead article. */
export function FeaturedPost({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
   return (
      <article className="group relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
         <BlogCover
            cover={post.cover}
            title={post.title}
            priority={priority}
            interactive
            sizes="(min-width: 1024px) 640px, 100vw"
            className="lg:col-span-7"
         />
         <div className="lg:col-span-5">
            <PostMeta post={post} />
            <h3 className="mt-3 text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-fg sm:text-[1.875rem]">
               <Link
                  href={`/blogs/${post.slug}`}
                  className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-signal">
                  {post.title}
               </Link>
            </h3>
            <p className="mt-3 line-clamp-3 text-[15.5px] leading-[1.65] text-fg-muted">
               {post.excerpt}
            </p>
            <p className="mt-6 text-sm font-medium text-fg">
               Read article{" "}
               <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-0.5">
                  →
               </span>
            </p>
         </div>
      </article>
   );
}

/** Scannable list row: date rail · title/excerpt · thumbnail. */
export function PostRow({ post, className }: { post: BlogPost; className?: string }) {
   return (
      <article
         className={cn(
            "group relative grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-b border-hairline py-7 sm:grid-cols-[8.5rem_1fr_auto]",
            className
         )}>
         <PostMeta
            post={post}
            showCategory={false}
            className="col-span-2 gap-x-3 sm:col-span-1 sm:flex-col sm:items-start sm:gap-0 sm:pt-1 [&>span[aria-hidden]]:hidden"
         />
         <div className="min-w-0">
            <p className="kicker text-[11px]">{post.category}</p>
            <h3 className="mt-1.5 text-[1.125rem] font-semibold leading-snug tracking-[-0.02em] text-fg transition-colors duration-150 group-hover:text-signal sm:text-[1.25rem]">
               <Link
                  href={`/blogs/${post.slug}`}
                  className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-signal">
                  {post.title}
               </Link>
            </h3>
            <p className="mt-2 line-clamp-2 text-[15px] leading-[1.6] text-fg-muted">{post.excerpt}</p>
         </div>
         <BlogCover
            cover={post.cover}
            title={post.title}
            sizes="160px"
            interactive
            className="hidden w-32 self-start sm:block md:w-40"
         />
      </article>
   );
}
