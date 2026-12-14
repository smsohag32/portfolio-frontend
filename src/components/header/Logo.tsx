import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ textClassName }: { textClassName?: string }) {
   return (
      <Link
         href="/"
         aria-label="Sohag Sheik, home"
         className="group inline-flex items-center gap-2.5">
         <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline-strong bg-surface text-fg transition-colors duration-200 group-hover:border-fg-subtle">
            <svg
               width="18"
               height="18"
               viewBox="0 0 24 24"
               fill="none"
               aria-hidden="true">
               <path
                  d="M16 7H10C8.34315 7 7 8.34315 7 10C7 11.6569 8.34315 13 10 13H14C15.6569 13 17 14.3431 17 16C17 17.6569 15.6569 19 14 19H8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
               <circle
                  cx="18"
                  cy="7"
                  r="1.4"
                  fill="var(--signal)"
               />
               <circle
                  cx="6"
                  cy="19"
                  r="1.4"
                  fill="currentColor"
               />
            </svg>
         </span>
         <span
            className={cn(
               "text-[17px] font-semibold tracking-[-0.03em] text-fg",
               textClassName
            )}>
            Sohag<span className="text-signal">.</span>
         </span>
      </Link>
   );
}
