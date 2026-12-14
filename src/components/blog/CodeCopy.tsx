"use client";

import { useEffect } from "react";

/**
 * Wires every rendered `[data-copy]` button inside `containerId` with one
 * delegated listener, so server-rendered code blocks stay plain HTML.
 */
export default function CodeCopy({ containerId }: { containerId: string }) {
   useEffect(() => {
      const root = document.getElementById(containerId);
      if (!root) return;
      const timers = new Map<Element, ReturnType<typeof setTimeout>>();

      const onClick = async (e: MouseEvent) => {
         const button = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
         if (!button || !root.contains(button)) return;
         const code = button.closest(".code-block")?.querySelector("pre code");
         if (!code) return;
         try {
            await navigator.clipboard.writeText(code.textContent ?? "");
         } catch {
            return;
         }
         const label = button.querySelector("span");
         button.setAttribute("data-copied", "");
         if (label) label.textContent = "Copied";
         clearTimeout(timers.get(button));
         timers.set(
            button,
            setTimeout(() => {
               button.removeAttribute("data-copied");
               if (label) label.textContent = "Copy";
            }, 1600)
         );
      };

      root.addEventListener("click", onClick);
      return () => {
         root.removeEventListener("click", onClick);
         timers.forEach(clearTimeout);
      };
   }, [containerId]);

   return null;
}
