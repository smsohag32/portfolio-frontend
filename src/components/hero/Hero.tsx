import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import profile from "@/assets/photo/sohag-portrait.jpg";
import { site } from "@/lib/site";

const facts = [
   { label: "Experience", value: "3+ years" },
   { label: "Shipped", value: "30+ projects" },
   { label: "Focus", value: "Fintech & Enterprise" },
];

const socials = [
   { label: "GitHub", href: site.github },
   { label: "LinkedIn", href: site.linkedin },
   { label: "Email", href: `mailto:${site.email}` },
];

/**
 * Server component. Renders in the first HTML response; the stagger is a CSS
 * keyframe (`.enter`), so nothing waits for hydration.
 */
export default function Hero() {
   return (
      <section className="relative overflow-hidden border-b border-hairline">
         {/* Fine grid, faded out so it reads as paper texture, not decoration */}
         <div
            aria-hidden="true"
            className="grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] opacity-60"
         />

         <div className="main-container relative grid grid-cols-1 items-center gap-12 pb-16 pt-[calc(var(--header-h)+44px)] lg:grid-cols-12 lg:items-start lg:gap-10 lg:pb-24 lg:pt-[calc(var(--header-h)+64px)]">
            <div className="lg:col-span-7">
               <p
                  className="enter kicker flex items-center gap-2.5"
                  style={{ "--i": 0 } as React.CSSProperties}>
                  <span className="relative flex h-1.5 w-1.5">
                     <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                  </span>
                  Available for work
               </p>

               <h1
                  className="enter mt-6 text-[2.875rem] font-semibold leading-[1.02] tracking-[-0.035em] text-fg sm:text-6xl lg:text-[4.5rem]"
                  style={{ "--i": 0 } as React.CSSProperties}>
                  Sohag Sheik
               </h1>
               <p
                  className="enter mt-2 text-[2rem] font-semibold leading-[1.08] tracking-[-0.035em] text-fg-subtle sm:text-[2.75rem] lg:text-[3.25rem]"
                  style={{ "--i": 1 } as React.CSSProperties}>
                  Full Stack Engineer
               </p>

               <p
                  className="enter mt-7 max-w-[34rem] text-[16.5px] leading-[1.65] text-fg-muted sm:text-[17px]"
                  style={{ "--i": 2 } as React.CSSProperties}>
                  I design and engineer scalable web applications, intuitive UI/UX interfaces, and
                  enterprise fintech solutions — currently building mission-critical software at
                  Project 2morrow. Focused on frontend architecture, system design, and full-stack
                  delivery with React, Next.js, TypeScript, and Node.js.
               </p>

               <div
                  className="enter mt-9 flex flex-wrap items-center gap-3"
                  style={{ "--i": 3 } as React.CSSProperties}>
                  <Link
                     href="/portfolio"
                     className="btn-primary group h-11 px-6">
                     View projects
                     <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                     />
                  </Link>
                  <Link
                     href="/contact-me"
                     className="btn-secondary h-11 px-6">
                     Get in touch
                  </Link>
               </div>

               <dl
                  className="enter mt-10 grid max-w-lg grid-cols-2 gap-x-8 border-t border-hairline sm:grid-cols-[auto_auto_1fr] sm:gap-x-10"
                  style={{ "--i": 4 } as React.CSSProperties}>
                  {facts.map((fact) => (
                     <div
                        key={fact.label}
                        className="border-b border-hairline py-4 sm:border-b-0">
                        <dt className="meta">{fact.label}</dt>
                        <dd className="tnum mt-1 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] text-fg">
                           {fact.value}
                        </dd>
                     </div>
                  ))}
               </dl>
            </div>

            {/* Portrait, framed like a print proof: crop marks + mono caption */}
            <figure className="relative mx-auto w-full max-w-[360px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:mt-8 lg:max-w-[390px]">
               <CropMarks />
               <div className="relative aspect-square overflow-hidden rounded-2xl border border-hairline bg-surface-2">
                  <Image
                     src={profile}
                     alt="Portrait of Sohag Sheik"
                     fill
                     priority
                     fetchPriority="high"
                     placeholder="blur"
                     sizes="(min-width: 1024px) 400px, 360px"
                     className="object-cover object-center"
                  />
               </div>
               <figcaption className="mt-4 flex items-center justify-between">
                  <span className="meta">Fig. 01 — Dhaka</span>
                  <span className="flex items-center gap-4">
                     {socials.map((s) => (
                        <a
                           key={s.label}
                           href={s.href}
                           target={s.href.startsWith("http") ? "_blank" : undefined}
                           rel={s.href.startsWith("http") ? "me noopener noreferrer" : undefined}
                           className="font-mono text-[12px] text-fg-muted underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-fg hover:decoration-signal">
                           {s.label}
                        </a>
                     ))}
                  </span>
               </figcaption>
            </figure>
         </div>
      </section>
   );
}

function CropMarks() {
   const mark = "absolute h-4 w-4 text-fg-subtle";
   return (
      <div
         aria-hidden="true"
         className="pointer-events-none absolute -inset-3 bottom-[calc(2.25rem-12px)]">
         {(
            [
               ["left-0 top-0", "M0 6V0h6"],
               ["right-0 top-0", "M10 0h6v6"],
               ["bottom-0 left-0", "M0 10v6h6"],
               ["bottom-0 right-0", "M10 16h6v-6"],
            ] as const
         ).map(([pos, d]) => (
            <svg
               key={pos}
               viewBox="0 0 16 16"
               className={`${mark} ${pos}`}>
               <path
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
               />
            </svg>
         ))}
      </div>
   );
}
