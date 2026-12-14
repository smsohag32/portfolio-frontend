import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import ProjectPlaceholder from "@/components/illustrations/ProjectPlaceholder";

export interface ProjectCardData {
   _id: string;
   name: string;
   image: string[];
   category: string;
   type: string;
   description: string;
   technologies: string[];
   link?: { server?: string; client?: string; live?: string };
   createdAt?: string;
   featured?: boolean;
   blur?: string;
}

const MAX_TECH = 4;
const norm = (s = "") => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Drops copy that only repeats the title/category (e.g. "BD Shop | E-commerce…"). */
export function cleanDescription(p: Pick<ProjectCardData, "name" | "description" | "category" | "type">) {
   let d = (p.description || "").trim();
   const name = norm(p.name);
   if (norm(d).startsWith(name)) d = d.slice(p.name.length).replace(/^[\s|:–—-]+/, "");
   const n = norm(d);
   if (!n || n === name || n === norm(p.category) || n === norm(p.type) || n.length < 16) return "";
   return d;
}

/** Category often duplicates type; show whichever is more specific, once. */
export function projectKind(p: Pick<ProjectCardData, "type" | "category" | "name">) {
   const candidates = [p.type, p.category].filter(
      (v) => v && norm(v) !== norm(p.name) && !/^(automation|web application)$/i.test(v.trim())
   );
   return candidates[0] || p.category || p.type || "";
}

export default function ProjectCard({
   project,
   variant = "default",
   priority = false,
}: {
   project: ProjectCardData;
   variant?: "default" | "feature";
   priority?: boolean;
}) {
   const href = `/portfolio/${project._id}`;
   const tech = project.technologies ?? [];
   const extra = tech.length - MAX_TECH;
   const description = cleanDescription(project);
   const kind = projectKind(project);
   const year = project.createdAt ? new Date(project.createdAt).getUTCFullYear() : null;
   const isFeature = variant === "feature";
   const cover = project.image?.find(Boolean);

   return (
      <article
         className={cn(
            "group relative",
            isFeature && "grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
         )}>
         <div
            className={cn(
               "relative aspect-[16/9] overflow-hidden rounded-xl border border-hairline bg-surface-2 transition-[border-color] duration-300 group-hover:border-hairline-strong",
               isFeature && "lg:col-span-7"
            )}>
            {cover ? (
               <Image
                  src={cover}
                  alt={`${project.name} screenshot`}
                  fill
                  priority={priority}
                  placeholder={project.blur ? "blur" : "empty"}
                  blurDataURL={project.blur}
                  sizes={isFeature ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 768px) 540px, 100vw"}
                  className="object-cover object-center transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.015]"
               />
            ) : (
               <ProjectPlaceholder className="h-full w-full" />
            )}
         </div>

         <div className={cn(isFeature ? "lg:col-span-5" : "mt-5")}>
            <div className="flex items-baseline justify-between gap-4">
               <p className="meta truncate">{kind}</p>
               {year && <time className="meta shrink-0">{year}</time>}
            </div>

            <h3
               className={cn(
                  "mt-2 font-semibold text-fg",
                  isFeature
                     ? "text-2xl leading-tight tracking-[-0.03em] sm:text-[1.75rem]"
                     : "text-lg leading-snug tracking-[-0.02em]"
               )}>
               <Link
                  href={href}
                  className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-signal">
                  {project.name}
               </Link>
               <ArrowUpRight
                  aria-hidden="true"
                  className="ml-1 inline h-4 w-4 -translate-y-px text-fg-subtle opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-px group-hover:opacity-100"
               />
            </h3>

            {description && (
               <p
                  className={cn(
                     "mt-2 text-fg-muted",
                     isFeature
                        ? "line-clamp-4 text-[15.5px] leading-[1.65]"
                        : "line-clamp-2 text-[14.5px] leading-[1.6]"
                  )}>
                  {description}
               </p>
            )}

            {tech.length > 0 && (
               <p className="mt-4 font-mono text-[12px] leading-5 text-fg-subtle">
                  {tech.slice(0, MAX_TECH).join(" · ")}
                  {extra > 0 && ` · +${extra}`}
               </p>
            )}

            {isFeature && (project.link?.live || project.link?.client) && (
               <div className="relative z-10 mt-7 flex flex-wrap gap-2">
                  <Link
                     href={href}
                     className="btn-primary h-9 px-4">
                     Case study
                  </Link>
                  {project.link?.live && (
                     <a
                        href={project.link.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary h-9 px-4">
                        Live ↗
                     </a>
                  )}
                  {project.link?.client && (
                     <a
                        href={project.link.client}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost h-9 px-4">
                        Source ↗
                     </a>
                  )}
               </div>
            )}
         </div>
      </article>
   );
}
