import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
   return {
      name: `${site.fullName} — ${site.role}`,
      short_name: site.name,
      description:
         "Portfolio of Sohag Sheik — Full Stack Software Engineer specializing in frontend architecture, UI/UX interfaces, system design, and enterprise fintech applications.",
      start_url: "/",
      display: "standalone",
      background_color: "#0a0a0b",
      theme_color: "#0a0a0b",
      icons: [
         {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
         },
      ],
   };
}
