"use client";

import { useDeferredValue, useMemo, useState } from "react";
import ProjectCard, { type ProjectCardData } from "../Home/ProjectCard";
import EmptyState from "@/components/illustrations/EmptyState";
import { cn } from "@/lib/utils";

const TAB_COUNT = 6;

/** Normalises spelling variants ("React Js", "React.js", "ReactJs") for filtering. */
const techKey = (t: string) =>
   t
      .toLowerCase()
      .replace(/\.?js\b/g, "")
      .replace(/[^a-z0-9+]/g, "");

export default function PortfolioExplorer({ projects }: { projects: ProjectCardData[] }) {
   const [query, setQuery] = useState("");
   const [tech, setTech] = useState<string | null>(null);
   const deferredQuery = useDeferredValue(query);

   const tabs = useMemo(() => {
      const counts = new Map<string, { label: string; n: number }>();
      for (const p of projects) {
         const seen = new Set<string>();
         for (const t of p.technologies ?? []) {
            const k = techKey(t);
            if (!k || seen.has(k)) continue;
            seen.add(k);
            const entry = counts.get(k) ?? { label: t.trim(), n: 0 };
            entry.n += 1;
            counts.set(k, entry);
         }
      }
      return [...counts.entries()]
         .sort((a, b) => b[1].n - a[1].n)
         .slice(0, TAB_COUNT)
         .map(([key, v]) => ({ key, label: v.label, n: v.n }));
   }, [projects]);

   const filtered = useMemo(() => {
      const q = deferredQuery.trim().toLowerCase();
      return projects.filter((p) => {
         const techMatch = !tech || p.technologies?.some((t) => techKey(t) === tech);
         if (!techMatch) return false;
         if (!q) return true;
         return [p.name, p.description, p.type, p.category, ...(p.technologies ?? [])]
            .join(" ")
            .toLowerCase()
            .includes(q);
      });
   }, [projects, deferredQuery, tech]);

   const isDefaultView = !tech && !deferredQuery.trim();
   const pinnedProject = useMemo(() => {
      if (!isDefaultView || filtered.length === 0) return null;
      return filtered.find((p) => p.featured) ?? filtered[0];
   }, [isDefaultView, filtered]);

   const gridProjects = useMemo(() => {
      if (!pinnedProject) return filtered;
      return filtered.filter((p) => p._id !== pinnedProject._id);
   }, [filtered, pinnedProject]);

   const reset = () => {
      setQuery("");
      setTech(null);
   };

   return (
      <>
         {pinnedProject && (
            <div className="mb-14">
               <ProjectCard
                  project={pinnedProject}
                  variant="feature"
                  priority
               />
            </div>
         )}

         <div className="mb-12 flex flex-col gap-4 border-y border-hairline py-4 lg:flex-row lg:items-center lg:justify-between">
            <div
               role="group"
               aria-label="Filter by technology"
               className="-mx-1 flex gap-1 overflow-x-auto px-1">
               <Tab
                  active={tech === null}
                  onClick={() => setTech(null)}
                  label="All"
                  count={projects.length}
               />
               {tabs.map((t) => (
                  <Tab
                     key={t.key}
                     active={tech === t.key}
                     onClick={() => setTech(tech === t.key ? null : t.key)}
                     label={t.label}
                     count={t.n}
                  />
               ))}
            </div>

            <label className="relative block w-full lg:w-72">
               <span className="sr-only">Search projects</span>
               <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
                  <circle
                     cx="7"
                     cy="7"
                     r="4.75"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="1.25"
                  />
                  <path
                     d="m10.5 10.5 3 3"
                     stroke="currentColor"
                     strokeWidth="1.25"
                     strokeLinecap="round"
                  />
               </svg>
               <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, stack, keyword"
                  className="field h-9 rounded-full py-0 pl-9 text-sm"
               />
            </label>
         </div>

         <p
            className="meta mb-8"
            aria-live="polite">
            {String(filtered.length).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}{" "}
            projects
         </p>

         {filtered.length === 0 ? (
            <EmptyState
               title="Nothing matches that filter"
               description="Try a different keyword or clear the technology filter."
               action={
                  <button
                     type="button"
                     onClick={reset}
                     className="btn-secondary">
                     Clear filters
                  </button>
               }
            />
         ) : (
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
               {gridProjects.map((project, i) => (
                  <div
                     key={project._id}
                     data-reveal
                     style={{ "--i": i % 2 } as React.CSSProperties}>
                     <ProjectCard
                        project={project}
                        priority={!pinnedProject && i < 2}
                     />
                  </div>
               ))}
            </div>
         )}
      </>
   );
}

function Tab({
   active,
   onClick,
   label,
   count,
}: {
   active: boolean;
   onClick: () => void;
   label: string;
   count: number;
}) {
   return (
      <button
         type="button"
         aria-pressed={active}
         onClick={onClick}
         className={cn(
            "inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-[13.5px] font-medium transition-colors duration-150",
            active ? "bg-fg text-canvas" : "text-fg-muted hover:bg-surface-2 hover:text-fg"
         )}>
         {label}
         <span className={cn("tnum font-mono text-[11px]", active ? "opacity-70" : "text-fg-subtle")}>
            {count}
         </span>
      </button>
   );
}
