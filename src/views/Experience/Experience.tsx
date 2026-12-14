import ExperienceTimeline from "./ExperienceTimeline";
import SectionHeading from "@/components/ui/section-heading";

export default function Experience() {
   return (
      <section className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge="Career"
               title="Professional"
               highlight="Experience"
               description="3+ years delivering production software — from core network infrastructure to enterprise fintech applications, UI/UX architecture, and scalable full-stack systems."
            />
            <ExperienceTimeline />
         </div>
      </section>
   );
}
