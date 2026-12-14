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
               description="Enterprise dashboards, e-commerce platforms, paperless meeting suites and developer tools, each with notes on how it was built."
            />
            <PortfolioExplorer projects={projects} />
         </div>
      </section>
   );
}
