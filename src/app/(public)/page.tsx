import Hero from "@/components/hero/Hero";
import ExperienceSection from "@/views/Home/ExperienceSection";
import Skills from "@/views/Home/Skills";
import ProjectSection from "@/views/Home/ProjectSection";
import Thoughts from "@/views/Home/Thoughts";
import ContactMe from "@/views/ContactMe/ContactMe";
import { getPosts, getProjects } from "@/lib/api";
import { withBlur } from "@/lib/images";

export const revalidate = 300;

export default async function Home() {
   const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
   const shown = await withBlur(projects.slice(0, 5));

   // Section numbers follow what is actually rendered.
   const sections = ["experience", "skills", "projects", ...(posts.length ? ["writing"] : []), "contact"];
   const n = (key: string) => String(sections.indexOf(key) + 1).padStart(2, "0");

   return (
      <>
         <Hero />
         <ExperienceSection index={n("experience")} />
         <Skills index={n("skills")} />
         <ProjectSection
            projects={shown}
            total={projects.length}
            index={n("projects")}
         />
         {posts.length > 0 && (
            <Thoughts
               posts={posts}
               index={n("writing")}
            />
         )}
         <ContactMe index={n("contact")} />
      </>
   );
}
