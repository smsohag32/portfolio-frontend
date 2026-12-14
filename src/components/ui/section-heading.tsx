import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
   /** Mono kicker above the title */
   badge: string;
   /** Optional section number shown before the kicker, e.g. "02" */
   index?: string;
   /** @deprecated kept for API compatibility; icons are no longer rendered */
   icon?: LucideIcon;
   /** Primary part of the title */
   title: string;
   /** Second half of the title, set in the secondary text colour */
   highlight?: string;
   description?: ReactNode;
   /** h1 once per page, h2 for sections */
   as?: "h1" | "h2";
   align?: "left" | "center";
   /** Right-aligned slot, e.g. a "View all" link */
   action?: ReactNode;
   className?: string;
}

export default function SectionHeading({
   badge,
   index,
   title,
   highlight,
   description,
   as = "h2",
   align = "left",
   action,
   className,
}: SectionHeadingProps) {
   const Heading = as;
   const isPage = as === "h1";
   const centered = align === "center";

   return (
      <div
         className={cn(
            "mb-12 flex flex-col gap-6 md:mb-14",
            !centered && action && "md:flex-row md:items-end md:justify-between",
            centered && "items-center text-center",
            className
         )}>
         <div className={cn("max-w-2xl", centered && "mx-auto")}>
            <p className={cn("kicker flex items-center gap-2.5", centered && "justify-center")}>
               {index && (
                  <>
                     <span className="tnum text-fg-subtle">{index}</span>
                     <span
                        aria-hidden="true"
                        className="h-px w-5 bg-hairline-strong"
                     />
                  </>
               )}
               {badge}
            </p>

            <Heading
               className={cn(
                  "mt-4 font-semibold text-fg",
                  isPage
                     ? "text-[2.375rem] leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-[3.5rem]"
                     : "text-[1.875rem] leading-[1.1] tracking-[-0.03em] sm:text-[2.25rem] lg:text-[2.5rem]"
               )}>
               {title}
               {highlight && (
                  <>
                     {" "}
                     <span className="text-fg-subtle">{highlight}</span>
                  </>
               )}
            </Heading>

            {description && (
               <p
                  className={cn(
                     "mt-4 max-w-xl text-[15.5px] leading-[1.65] text-fg-muted sm:text-base",
                     centered && "mx-auto"
                  )}>
                  {description}
               </p>
            )}
         </div>

         {action && <div className="shrink-0">{action}</div>}
      </div>
   );
}
