"use client";

import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export default function ThemeToggle({ className }: { className?: string }) {
   const { resolvedTheme, setTheme } = useTheme();

   return (
      <button
         type="button"
         onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
         aria-label="Toggle colour theme"
         className={cn(
            "relative inline-flex h-9 w-9 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg",
            className
         )}>
         {/* Sun: visible in dark mode */}
         <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            aria-hidden="true"
            className="hidden dark:block">
            <circle
               cx="8"
               cy="8"
               r="3"
               fill="none"
               stroke="currentColor"
               strokeWidth="1.25"
            />
            <path
               d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"
               stroke="currentColor"
               strokeWidth="1.25"
               strokeLinecap="round"
            />
         </svg>
         {/* Moon: visible in light mode */}
         <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            aria-hidden="true"
            className="block dark:hidden">
            <path
               d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z"
               fill="none"
               stroke="currentColor"
               strokeWidth="1.25"
               strokeLinejoin="round"
            />
         </svg>
      </button>
   );
}
