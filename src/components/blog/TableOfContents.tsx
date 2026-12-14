"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/lib/blog/markdown";

/**
 * Highlights the last heading that has scrolled past the top reading line.
 * Uses IntersectionObserver to wake up, then a cheap position check.
 */
export default function TableOfContents({ headings }: { headings: TocHeading[] }) {
   const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);

   useEffect(() => {
      const els = headings
         .map((h) => document.getElementById(h.id))
         .filter((el): el is HTMLElement => Boolean(el));
      if (!els.length) return;

      const pick = () => {
         const line = 120;
         let current = els[0].id;
         for (const el of els) {
            if (el.getBoundingClientRect().top - line <= 0) current = el.id;
            else break;
         }
         setActive(current);
      };

      const io = new IntersectionObserver(pick, { rootMargin: "-100px 0px -55% 0px" });
      els.forEach((el) => io.observe(el));
      pick();
      return () => io.disconnect();
   }, [headings]);

   if (headings.length < 2) return null;

   return (
      <nav aria-label="On this page">
         <p className="kicker">On this page</p>
         <ol className="mt-4 space-y-0.5 border-l border-hairline">
            {headings.map((h) => (
               <li key={h.id}>
                  <a
                     href={`#${h.id}`}
                     aria-current={active === h.id ? "location" : undefined}
                     className={cn(
                        "-ml-px block border-l py-1.5 text-[13.5px] leading-snug transition-colors duration-150",
                        h.depth === 3 ? "pl-7" : "pl-4",
                        active === h.id
                           ? "border-signal text-fg"
                           : "border-transparent text-fg-subtle hover:text-fg"
                     )}>
                     {h.text}
                  </a>
               </li>
            ))}
         </ol>
      </nav>
   );
}
