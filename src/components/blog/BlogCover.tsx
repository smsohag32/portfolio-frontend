import Image from "next/image";
import { cn } from "@/lib/utils";
import type { BlogCover as Cover } from "@/lib/blog/types";
import { isOptimizableImage } from "@/lib/image-hosts";
import { VectorCover } from "./covers";

/** Neutral 4×3 placeholder for remote photos while they load (no layout shift: the box is fixed-aspect). */
const BLUR =
   "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0IDMiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjMiIGZpbGw9IiM4ODgiIGZpbGwtb3BhY2l0eT0iLjEyIi8+PC9zdmc+";

export default function BlogCover({
   cover,
   title,
   aspect = "aspect-[16/10]",
   sizes = "(min-width: 1024px) 50vw, 100vw",
   priority = false,
   blurDataURL,
   className,
   interactive = false,
}: {
   cover?: Cover;
   title: string;
   aspect?: string;
   sizes?: string;
   priority?: boolean;
   blurDataURL?: string;
   className?: string;
   /** Subtle zoom when an ancestor `.group` is hovered */
   interactive?: boolean;
}) {
   const isImage = cover?.kind === "image" && cover.url;

   return (
      <div
         className={cn(
            "relative overflow-hidden rounded-xl border border-hairline bg-surface-2 transition-[border-color] duration-300",
            interactive && "group-hover:border-hairline-strong",
            aspect,
            className
         )}>
         {isImage ? (
            <Image
               src={cover!.url!}
               alt={cover?.alt || title}
               fill
               priority={priority}
               sizes={sizes}
               placeholder="blur"
               blurDataURL={blurDataURL || BLUR}
               unoptimized={!isOptimizableImage(cover!.url)}
               className={cn(
                  "object-cover",
                  interactive &&
                     "transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.015]"
               )}
            />
         ) : (
            <VectorCover
               id={cover?.vector}
               title={cover?.alt || `Illustration for “${title}”`}
               className={cn(
                  interactive &&
                     "transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.015]"
               )}
            />
         )}
      </div>
   );
}
