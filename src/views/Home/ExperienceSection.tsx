import Link from "next/link";
import ExperienceTimeline from "../Experience/ExperienceTimeline";
import SectionHeading from "@/components/ui/section-heading";

export default function ExperienceSection({ index }: { index?: string }) {
   return (
      <section className="py-24 lg:py-32">
         <div className="main-container">
            <SectionHeading
               index={index}
               badge="Career"
               title="Professional"
               highlight="Experience"
               description="3+ years architecting and shipping production web applications — specializing in enterprise fintech platforms, scalable frontend systems, and end-to-end product engineering."
               action={
                  <Link
                     href="/experience"
                     className="link text-sm font-medium">
                     Full timeline
                  </Link>
               }
            />
            <ExperienceTimeline />
         </div>
      </section>
   );
}
