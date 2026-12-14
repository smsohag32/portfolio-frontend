import SectionHeading from "@/components/ui/section-heading";

const capabilities = [
   {
      code: "A",
      name: "Interface engineering",
      note: "Component systems and dense, keyboard-friendly screens that stay fast as data grows.",
      items: ["React", "Next.js App Router", "TypeScript", "Tailwind CSS", "Radix / shadcn/ui"],
   },
   {
      code: "B",
      name: "Data & state",
      note: "Server-state caching, optimistic updates and form-heavy operational workflows.",
      items: ["RTK Query", "Redux Toolkit", "TanStack Query", "React Hook Form + Zod", "Recharts"],
   },
   {
      code: "C",
      name: "Backend & APIs",
      note: "Contract-first REST, authenticated real-time channels, pragmatic data modelling.",
      items: ["Node.js / Express", "MongoDB / Mongoose", "PostgreSQL / MySQL", "WebSocket / Socket.io", "JWT auth"],
   },
   {
      code: "D",
      name: "Delivery",
      note: "Shipping in small, reviewable increments and keeping production observable.",
      items: ["Git & code review", "Docker", "AWS / Vercel", "Figma handoff", "Jira"],
   },
];

export default function SkillsSection({ index }: { index?: string }) {
   return (
      <section className="border-y border-hairline bg-surface py-24 lg:py-32">
         <div className="main-container">
            <SectionHeading
               index={index}
               badge="Capabilities"
               title="Skills &"
               highlight="Expertise"
               description="The stack I reach for, grouped by the problems it solves rather than by logo."
            />

            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-hairline sm:grid-cols-2 lg:grid-cols-4">
               {capabilities.map((cap, i) => (
                  <div
                     key={cap.code}
                     data-reveal
                     style={{ "--i": i } as React.CSSProperties}
                     className="flex flex-col border-hairline p-6 [&:not(:last-child)]:border-b sm:[&:nth-child(n+3)]:border-b-0 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(n)]:border-b-0 lg:[&:not(:last-child)]:border-r">
                     <p className="meta">
                        {cap.code}/0{i + 1}
                     </p>
                     <h3 className="mt-6 text-[17px] font-semibold tracking-[-0.02em] text-fg">
                        {cap.name}
                     </h3>
                     <p className="mt-2 text-[14.5px] leading-[1.6] text-fg-muted">{cap.note}</p>
                     <ul className="mt-6 border-t border-hairline">
                        {cap.items.map((item) => (
                           <li
                              key={item}
                              className="border-b border-hairline py-2.5 text-[14px] tracking-[-0.005em] text-fg last:border-b-0">
                              {item}
                           </li>
                        ))}
                     </ul>
                  </div>
               ))}
            </div>
         </div>
      </section>
   );
}
