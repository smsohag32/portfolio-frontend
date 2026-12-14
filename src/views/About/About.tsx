import Image from "next/image";
import Link from "next/link";
import myPhoto from "@/assets/photo/sohag-portrait.jpg";
import SectionHeading from "@/components/ui/section-heading";
import { experiences } from "@/data/experience";
import { certifications } from "@/data/certifications";
import { site } from "@/lib/site";

const RESUME_URL =
   "https://drive.google.com/file/d/1Xl200kL9k4eI0Jm9p3e7w0x4k7_Z_X9y/view?usp=sharing";

const facts = [
   { label: "Experience", value: "3+ years" },
   { label: "Projects", value: "30+ shipped" },
   { label: "Focus", value: "Fintech & Enterprise" },
   { label: "Based in", value: "Dhaka · GMT+6" },
];

export default function AboutPage() {
   return (
      <div className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge="About"
               title="Crafting digital"
               highlight="solutions"
               description="Full Stack Software Engineer with 3+ years of experience crafting enterprise applications, fintech solutions, and scalable frontend architectures."
            />

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
               <aside className="lg:col-span-4">
                  <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
                     <div className="relative aspect-square max-w-[300px] overflow-hidden rounded-2xl border border-hairline bg-surface-2">
                        <Image
                           src={myPhoto}
                           alt={`Portrait of ${site.fullName}`}
                           fill
                           priority
                           placeholder="blur"
                           sizes="300px"
                           className="object-cover object-center"
                        />
                     </div>
                     <p className="mt-5 text-[17px] font-semibold tracking-[-0.02em] text-fg">
                        {site.fullName}
                     </p>
                     <p className="meta mt-0.5">
                        {site.role} · {site.location}
                     </p>
                     <a
                        href={RESUME_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary mt-6">
                        Résumé (PDF) ↗
                     </a>
                  </div>
               </aside>

               <div className="lg:col-span-8">
                  <div className="max-w-prose space-y-5 text-[17px] leading-[1.75] text-fg-muted">
                     <p>
                        <span className="text-fg">
                           I&apos;m a Full Stack Software Engineer focused on frontend engineering,
                           thoughtful UI/UX, and system design.
                        </span>{" "}
                        I turn complex business domains into fast, resilient, and intuitive web
                        applications — where every interaction, state transition, and data
                        visualization feels effortless even at enterprise scale.
                     </p>
                     <p>
                        At Project 2morrow Software Ltd., I engineer mission-critical fintech and
                        banking applications — including real-time fraud risk monitoring, loan
                        recovery analytics, data-intensive reporting platforms, and high-volume workflow
                        automation tools. Beyond shipping features, I focus on frontend
                        architecture: reusable design systems, clean module boundaries, predictable
                        state and caching layers, and real-time data pipelines.
                     </p>
                     <p>
                        Across the stack, I build with React, Next.js, TypeScript, Tailwind CSS,
                        Redux Toolkit, and TanStack Query on the frontend, paired with Node.js,
                        Express, NestJS, PostgreSQL, and MongoDB on the backend. I care deeply about
                        end-to-end system design — aligning API contracts, performance budgets, and
                        visual craft so enterprise products scale cleanly and remain a joy to use.
                     </p>
                  </div>

                  <dl className="mt-12 grid grid-cols-2 border-t border-hairline sm:grid-cols-4">
                     {facts.map((f) => (
                        <div
                           key={f.label}
                           className="border-b border-hairline py-4 pr-4">
                           <dt className="meta">{f.label}</dt>
                           <dd className="tnum mt-1 text-[14.5px] font-medium text-fg">{f.value}</dd>
                        </div>
                     ))}
                  </dl>

                  {/* Experience summary */}
                  <section className="mt-20">
                     <div className="flex items-baseline justify-between">
                        <h2 className="text-[1.375rem] font-semibold tracking-[-0.025em] text-fg">
                           Work
                        </h2>
                        <Link
                           href="/experience"
                           className="link text-sm">
                           Full timeline
                        </Link>
                     </div>
                     <ul className="mt-6 border-t border-hairline">
                        {experiences.map((exp) => (
                           <li
                              key={exp.id}
                              className="grid grid-cols-1 gap-1 border-b border-hairline py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                              <span className="meta pt-0.5">{exp.duration}</span>
                              <div>
                                 <p className="text-[15.5px] font-medium tracking-[-0.01em] text-fg">
                                    {exp.title}{" "}
                                    <span className="font-normal text-fg-subtle">at {exp.company}</span>
                                 </p>
                                 <p className="mt-1.5 line-clamp-2 text-[14.5px] leading-[1.6] text-fg-muted">
                                    {exp.highlights[0]}
                                 </p>
                              </div>
                           </li>
                        ))}
                     </ul>
                  </section>

                  {/* Certifications */}
                  <section className="mt-20">
                     <div className="flex items-baseline justify-between">
                        <h2 className="text-[1.375rem] font-semibold tracking-[-0.025em] text-fg">
                           Certifications
                        </h2>
                        <span className="meta">{certifications.length} verified</span>
                     </div>
                     <ul className="mt-6 border-t border-hairline">
                        {certifications.map((cert) => (
                           <li key={cert.id}>
                              <a
                                 href={cert.credentialUrl}
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-hairline py-5 sm:grid-cols-[7rem_1fr_auto]">
                                 <span className="meta hidden sm:block">{cert.issuer}</span>
                                 <span>
                                    <span className="block text-[15.5px] font-medium tracking-[-0.01em] text-fg transition-colors group-hover:text-signal">
                                       {cert.title}
                                    </span>
                                    <span className="meta mt-1 block">
                                       <span className="sm:hidden">{cert.issuer} · </span>
                                       {cert.skills.slice(0, 3).join(" · ")}
                                    </span>
                                 </span>
                                 <span className="meta whitespace-nowrap">
                                    {cert.issueDate}{" "}
                                    <span
                                       aria-hidden="true"
                                       className="inline-block transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px">
                                       ↗
                                    </span>
                                 </span>
                              </a>
                           </li>
                        ))}
                     </ul>
                  </section>
               </div>
            </div>
         </div>
      </div>
   );
}
