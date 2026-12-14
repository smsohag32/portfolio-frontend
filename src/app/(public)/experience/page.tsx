import type { Metadata } from "next";
import Experience from "@/views/Experience/Experience";

export const metadata: Metadata = {
   title: "Experience",
   description: "Roles, responsibilities and impact: enterprise fintech front-end engineering and more.",
   alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
   return <Experience />;
}
