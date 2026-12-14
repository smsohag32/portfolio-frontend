import { cn } from "@/lib/utils";
import { formatDate, postDate, type BlogPost } from "@/lib/blog/types";

export default function PostMeta({
   post,
   showCategory = true,
   className,
}: {
   post: Pick<BlogPost, "category" | "publishedAt" | "createdAt" | "readingTime">;
   showCategory?: boolean;
   className?: string;
}) {
   const iso = postDate(post);
   return (
      <p className={cn("meta flex flex-wrap items-center gap-x-2", className)}>
         {showCategory && post.category && (
            <>
               <span className="text-fg-muted">{post.category}</span>
               <span aria-hidden="true">·</span>
            </>
         )}
         <time dateTime={iso}>{formatDate(iso)}</time>
         <span aria-hidden="true">·</span>
         <span>{post.readingTime} min read</span>
      </p>
   );
}
