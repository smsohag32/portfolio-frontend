import type { Metadata } from "next";
import Portfolio from "@/views/Portfolio/Portfolio";

export const revalidate = 300;

export const metadata: Metadata = {
   title: "Portfolio",
   description: "Selected projects: enterprise dashboards, e-commerce platforms and developer tools.",
   alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
   return <Portfolio />;
}
