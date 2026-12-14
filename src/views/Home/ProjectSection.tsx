import Link from "next/link";
import ProjectCard, { type ProjectCardData } from "./ProjectCard";
import SectionHeading from "@/components/ui/section-heading";
import EmptyState from "@/components/illustrations/EmptyState";

export default function ProjectSection({
   projects,
   total,
   index,
}: {
   projects: ProjectCardData[];
   total?: number;
   index?: string;
}) {
   const [featured, ...rest] = projects;

   return (
      <section className="py-24 lg:py-32">
         <div className="main-container">
            <SectionHeading
               index={index}
               badge="Selected work"
               title="Featured"
               highlight="Projects"
               description="Selected full-stack applications, local-first AI tools, and enterprise platforms — designed and engineered end to end for speed, scalability, and clarity."
               action={
                  <Link
                     href="/portfolio"
                     className="link text-sm font-medium">
                     All projects ({total ?? projects.length})
                  </Link>
               }
            />

            {!featured ? (
               <EmptyState
                  title="Projects are loading slowly"
                  description="The project API didn't respond in time. The full list is on the portfolio page."
                  action={
                     <Link
                        href="/portfolio"
                        className="btn-secondary">
                        Open portfolio
                     </Link>
                  }
               />
            ) : (
               <>
                  <div data-reveal>
                     <ProjectCard
                        project={featured}
                        variant="feature"
                     />
                  </div>

                  <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
                     {rest.slice(0, 4).map((project, i) => (
                        <div
                           key={project._id}
                           data-reveal
                           style={{ "--i": i % 2 } as React.CSSProperties}>
                           <ProjectCard project={project} />
                        </div>
                     ))}
                  </div>
               </>
            )}
         </div>
      </section>
   );
}
