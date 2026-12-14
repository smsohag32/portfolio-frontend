import type { Metadata } from "next";
import About from "@/views/About/About";

export const metadata: Metadata = {
   title: "About",
   description:
      "Full stack engineer with 3+ years building enterprise dashboards and end-to-end web applications.",
   alternates: { canonical: "/about" },
};

export default function AboutPage() {
   return <About />;
}
