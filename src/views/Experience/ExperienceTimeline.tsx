import Image from "next/image";
import { experiences } from "@/data/experience";

export default function ExperienceTimeline() {
   return (
      <ol className="border-t border-hairline">
         {experiences.map((item, index) => (
            <li
               key={item.id}
               data-reveal
               style={{ "--i": index } as React.CSSProperties}
               className="grid grid-cols-1 gap-6 border-b border-hairline py-10 md:grid-cols-12 md:gap-10 md:py-12">
               {/* Meta column */}
               <div className="md:col-span-4">
                  <div className="md:sticky md:top-[calc(var(--header-h)+32px)]">
                     <p className="meta flex items-center gap-2">
                        <time>{item.duration}</time>
                        {item.current && (
                           <span className="inline-flex items-center gap-1.5 text-signal">
                              <span className="h-1 w-1 rounded-full bg-signal" />
                              Now
                           </span>
                        )}
                     </p>
                     <div className="mt-4 flex items-center gap-3">
                        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-hairline bg-white">
                           <Image
                              src={item.img}
                              alt=""
                              fill
                              sizes="36px"
                              className="object-contain p-1.5"
                           />
                        </span>
                        <div className="min-w-0">
                           <p className="truncate text-[15px] font-medium tracking-[-0.01em] text-fg">
                              {item.company}
                           </p>
                           {item.location && <p className="meta">{item.location}</p>}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Content column */}
               <div className="md:col-span-8">
                  <h3 className="text-xl font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-[1.375rem]">
                     {item.title}
                  </h3>
                  <ul className="mt-5 space-y-3">
                     {item.highlights.map((highlight) => (
                        <li
                           key={highlight}
                           className="relative pl-5 text-[15.5px] leading-[1.65] text-fg-muted">
                           <span
                              aria-hidden="true"
                              className="absolute left-0 top-[0.8em] h-px w-2.5 bg-fg-subtle"
                           />
                           {highlight}
                        </li>
                     ))}
                  </ul>
                  <p className="mt-6 font-mono text-[12.5px] leading-6 text-fg-subtle">
                     {item.skills.join("  ·  ")}
                  </p>
               </div>
            </li>
         ))}
      </ol>
   );
}
