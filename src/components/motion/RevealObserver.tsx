"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One observer for the whole site. Any element with `data-reveal` fades/slides
 * in once when it enters the viewport (styles in globals.css). Server
 * components opt in with an attribute; no per-element client JS.
 */
export default function RevealObserver() {
   const pathname = usePathname();

   useEffect(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pending = () =>
         Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));

      if (reduce || !("IntersectionObserver" in window)) {
         pending().forEach((el) => el.setAttribute("data-in", ""));
         return;
      }

      const io = new IntersectionObserver(
         (entries) => {
            for (const entry of entries) {
               if (!entry.isIntersecting) continue;
               entry.target.setAttribute("data-in", "");
               io.unobserve(entry.target);
            }
         },
         { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
      );

      const observeAll = () => pending().forEach((el) => io.observe(el));
      observeAll();

      // Client-rendered islands (filters, search results) mount after this runs.
      let frame = 0;
      const mo = new MutationObserver(() => {
         if (frame) return;
         frame = requestAnimationFrame(() => {
            frame = 0;
            observeAll();
         });
      });
      mo.observe(document.body, { childList: true, subtree: true });

      return () => {
         cancelAnimationFrame(frame);
         io.disconnect();
         mo.disconnect();
      };
   }, [pathname]);

   return null;
}
