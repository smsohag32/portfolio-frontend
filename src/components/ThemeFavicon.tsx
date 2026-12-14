"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

export default function ThemeFavicon() {
   const { resolvedTheme } = useTheme();

   useEffect(() => {
      if (!resolvedTheme) return;

      const href = resolvedTheme === "dark" ? "/favicon-dark.svg" : "/favicon-light.svg";
      const links = document.querySelectorAll<HTMLLinkElement>(
         'link[rel="icon"], link[rel="shortcut icon"]'
      );

      if (links.length === 0) {
         const link = document.createElement("link");
         link.rel = "icon";
         link.type = "image/svg+xml";
         link.href = href;
         document.head.appendChild(link);
         return;
      }

      links.forEach((link) => {
         link.type = "image/svg+xml";
         link.href = href;
      });
   }, [resolvedTheme]);

   return null;
}
