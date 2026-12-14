"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Copies `value` (or the current URL when `value` is omitted). */
export default function CopyButton({
   value,
   label = "Copy",
   copiedLabel = "Copied",
   className,
}: {
   value?: string;
   label?: string;
   copiedLabel?: string;
   className?: string;
}) {
   const [copied, setCopied] = useState(false);
   const timer = useRef<ReturnType<typeof setTimeout>>();

   useEffect(() => () => clearTimeout(timer.current), []);

   const copy = async () => {
      try {
         await navigator.clipboard.writeText(value ?? window.location.href);
         setCopied(true);
         clearTimeout(timer.current);
         timer.current = setTimeout(() => setCopied(false), 1600);
      } catch {
         /* clipboard blocked: leave the label unchanged */
      }
   };

   return (
      <button
         type="button"
         onClick={copy}
         className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline px-3 font-mono text-[12px] text-fg-muted transition-colors duration-150 hover:border-hairline-strong hover:text-fg",
            copied && "text-signal hover:text-signal",
            className
         )}>
         <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            aria-hidden="true">
            {copied ? (
               <path
                  d="M2 6.5 4.75 9 10 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
            ) : (
               <>
                  <rect
                     x="3.5"
                     y="3.5"
                     width="7"
                     height="7"
                     rx="1.5"
                     fill="none"
                     stroke="currentColor"
                  />
                  <path
                     d="M8.5 1.5h-6a1 1 0 0 0-1 1v6"
                     fill="none"
                     stroke="currentColor"
                  />
               </>
            )}
         </svg>
         <span aria-live="polite">{copied ? copiedLabel : label}</span>
      </button>
   );
}
