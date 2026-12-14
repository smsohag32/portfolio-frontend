import SectionHeading from "@/components/ui/section-heading";
import { getProjects } from "@/lib/api";
import { withBlur } from "@/lib/images";
import PortfolioExplorer from "./PortfolioExplorer";

export default async function Portfolio() {
   const projects = await withBlur(await getProjects());

   return (
      <section className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge="Portfolio"
               title="Featured"
               highlight="Projects"
               description="A curated showcase of shipped software — from local-first AI suites and browser extensions to enterprise management platforms and full-stack web applications, engineered for performance, system design, and refined UI/UX."
            />
            <PortfolioExplorer projects={projects} />
         </div>
      </section>
   );
}
