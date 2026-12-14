import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Code2, Globe, Layers, Server } from "lucide-react";
import { getProject } from "@/lib/api";
import { blurDataURL } from "@/lib/images";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";
import ProjectGallery from "@/views/Portfolio/ProjectGallery";
import { cleanDescription, projectKind } from "@/views/Home/ProjectCard";

export const revalidate = 300;

type Props = { params: Promise<{ id: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { id } = await params;
   const project = await getProject(id[0]);
   if (!project) return { title: "Project not found" };
   const description = cleanDescription(project) || `${project.name}: ${projectKind(project)}`;
   const ogImage = project.image?.[0] || ogUrl(project.name, projectKind(project));
   const canonical = `/portfolio/${project._id}`;
   return {
      title: project.name,
      description: description.slice(0, 160),
      keywords: [project.name, project.category, project.type, ...(project.technologies ?? [])].filter(Boolean),
      alternates: { canonical },
      openGraph: {
         type: "website",
         url: canonical,
         title: `${project.name} · Sohag Sheik`,
         description: description.slice(0, 200),
         images: [{ url: ogImage, width: 1200, height: 630, alt: project.name }],
      },
      twitter: {
         card: "summary_large_image",
         title: `${project.name} · Sohag Sheik`,
         description: description.slice(0, 200),
         images: [ogImage],
      },
   };
}

export default async function ProjectDetailsPage({ params }: Props) {
   const { id } = await params;
   const project = await getProject(id[0]);
   if (!project) notFound();

   const images = (project.image ?? []).filter(Boolean);
   const blur = await blurDataURL(images[0]);
   const description = cleanDescription(project);
   const year = project.createdAt ? new Date(project.createdAt).getUTCFullYear() : null;
   const live = project.link?.live || undefined;
   const sources = [
      { label: "Source code", kind: "client" as const, href: project.link?.client },
      { label: "Backend source", kind: "server" as const, href: project.link?.server },
   ].filter((l): l is { label: string; kind: "client" | "server"; href: string } => Boolean(l.href));

   // If both client and server exist, distinguish them clearly
   const normalizedSources = sources.map((s) => ({
      ...s,
      label: sources.length > 1 && s.kind === "client" ? "Frontend source" : s.label,
   }));

   const liveHost = live ? live.replace(/^https?:\/\//, "").replace(/\/$/, "") : null;
   const featureCount = project.features?.length ?? 0;
   const techCount = project.technologies?.length ?? 0;

   const specs = [
      { label: "Type", value: projectKind(project) },
      { label: "Category", value: project.category },
      { label: "Year", value: year ? String(year) : "—" },
      ...(featureCount > 0
         ? [{ label: "Capabilities", value: `${String(featureCount).padStart(2, "0")} modules` }]
         : []),
   ].filter((s, i, arr) => s.value && arr.findIndex((o) => o.value === s.value) === i);

   const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
         {
            "@type": "SoftwareApplication",
            name: project.name,
            description,
            url: `${SITE_URL}/portfolio/${project._id}`,
            applicationCategory: project.category || "WebApplication",
            operatingSystem: "Web",
            image: images[0]
               ? images[0].startsWith("http")
                  ? images[0]
                  : `${SITE_URL}${images[0]}`
               : undefined,
            sameAs: [live, project.link?.client, project.link?.server].filter(Boolean),
            keywords: (project.technologies ?? []).join(", "),
            author: { "@id": `${SITE_URL}/#person` },
         },
         breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Portfolio", path: "/portfolio" },
            { name: project.name, path: `/portfolio/${project._id}` },
         ]),
      ],
   };

   return (
      <article className="pb-24 pt-[calc(var(--header-h)+48px)] lg:pb-32">
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <div className="main-container">
            {/* Split Editorial Header */}
            <header className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
               <div className="lg:col-span-8">
                  <p className="kicker">{projectKind(project)}</p>
                  <h1 className="mt-3 text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.035em] text-fg sm:text-5xl lg:text-[3.25rem]">
                     {project.name}
                  </h1>
                  {description && (
                     <p className="mt-4 max-w-2xl text-[16px] leading-[1.7] text-fg-muted sm:text-[16.5px]">
                        {description}
                     </p>
                  )}
               </div>

               {(live || normalizedSources.length > 0) && (
                  <div className="flex flex-wrap items-center gap-2.5 lg:col-span-4 lg:justify-end">
                     {live && (
                        <a
                           href={live}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="btn-primary group">
                           <Globe className="h-4 w-4" strokeWidth={1.75} />
                           Launch live
                           <ArrowUpRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px"
                              strokeWidth={1.75}
                           />
                        </a>
                     )}
                     {normalizedSources.map((l) => (
                        <a
                           key={l.label}
                           href={l.href}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="btn-secondary">
                           {l.kind === "server" ? (
                              <Server className="h-4 w-4" strokeWidth={1.75} />
                           ) : (
                              <Code2 className="h-4 w-4" strokeWidth={1.75} />
                           )}
                           {l.label}
                        </a>
                     ))}
                  </div>
               )}
            </header>

            {/* Horizontal Specification Strip */}
            {specs.length > 0 && (
               <dl className="mt-9 grid grid-cols-2 border-y border-hairline sm:grid-cols-4">
                  {specs.map((s) => (
                     <div
                        key={s.label}
                        className="border-b border-hairline py-4 pr-4 last:border-b-0 sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0">
                        <dt className="meta">{s.label}</dt>
                        <dd className="mt-1 text-[14.5px] font-medium tracking-[-0.01em] text-fg">
                           {s.value}
                        </dd>
                     </div>
                  ))}
               </dl>
            )}

            {/* Showcase Gallery */}
            <div className="mt-10 lg:mt-12">
               <ProjectGallery
                  images={images}
                  name={project.name}
                  blur={blur}
               />
            </div>

            {/* Main Content + Compact Sticky Sidebar */}
            <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
               {/* Editorial Single-Row Capabilities List */}
               {featureCount > 0 && (
                  <section className="lg:col-span-8">
                     <div className="flex items-baseline justify-between gap-4">
                        <h2 className="kicker">Key capabilities</h2>
                        <span className="meta tabular-nums">
                           {String(featureCount).padStart(2, "0")} highlights
                        </span>
                     </div>

                     <ol className="mt-5 border-t border-hairline">
                        {project.features.map((f, i) => (
                           <li
                              key={f.title}
                              className="group grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-hairline py-5 transition-colors">
                              <span className="meta pt-0.5 text-signal tabular-nums">
                                 {String(i + 1).padStart(2, "0")}
                              </span>
                              <div>
                                 <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-fg">
                                    {f.title}
                                 </h3>
                                 <p className="mt-1.5 max-w-2xl text-[14.5px] leading-[1.7] text-fg-muted">
                                    {f.details}
                                 </p>
                              </div>
                           </li>
                        ))}
                     </ol>
                  </section>
               )}

               {/* Compact, viewport-safe sticky sidebar */}
               <aside className="lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:max-h-[calc(100vh-var(--header-h)-48px)] lg:overflow-y-auto">
                  <div className="space-y-4">
                     {/* Tech Stack Card */}
                     {techCount > 0 && (
                        <div className="panel p-5">
                           <div className="flex items-center justify-between gap-2">
                              <h2 className="kicker flex items-center gap-2">
                                 <Layers className="h-3.5 w-3.5 text-fg-subtle" strokeWidth={1.75} />
                                 Tech stack
                              </h2>
                              <span className="meta tabular-nums">{techCount}</span>
                           </div>
                           <ul className="mt-4 flex flex-wrap gap-1.5">
                              {project.technologies.map((t) => (
                                 <li
                                    key={t}
                                    className="rounded-md border border-hairline bg-surface-2 px-2.5 py-1 font-mono text-[11.5px] leading-tight text-fg-muted">
                                    {t}
                                 </li>
                              ))}
                           </ul>
                        </div>
                     )}

                     {/* Compact Live & Source Links Card */}
                     {(live || normalizedSources.length > 0) && (
                        <div className="panel overflow-hidden">
                           {live && (
                              <div className="p-5">
                                 <div className="flex items-center justify-between gap-2">
                                    <p className="kicker">Live preview</p>
                                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                                       <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
                                       Online
                                    </span>
                                 </div>
                                 <p className="mt-2.5 truncate font-mono text-[12.5px] text-fg-muted">
                                    {liveHost}
                                 </p>
                                 <a
                                    href={live}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary group mt-4 w-full justify-center">
                                    Launch application
                                    <ArrowUpRight
                                       className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px"
                                       strokeWidth={1.75}
                                    />
                                 </a>
                              </div>
                           )}

                           {normalizedSources.length > 0 && (
                              <ul className={live ? "border-t border-hairline" : ""}>
                                 {normalizedSources.map((l) => (
                                    <li
                                       key={l.label}
                                       className="border-b border-hairline last:border-b-0">
                                       <a
                                          href={l.href}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="group flex items-center justify-between gap-3 px-5 py-3 text-[13.5px] font-medium text-fg transition-colors hover:bg-surface-2">
                                          <span className="inline-flex items-center gap-2">
                                             {l.kind === "server" ? (
                                                <Server className="h-3.5 w-3.5 text-fg-subtle" strokeWidth={1.75} />
                                             ) : (
                                                <Code2 className="h-3.5 w-3.5 text-fg-subtle" strokeWidth={1.75} />
                                             )}
                                             {l.label}
                                          </span>
                                          <ArrowUpRight
                                             className="h-3.5 w-3.5 text-fg-subtle transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-fg"
                                             strokeWidth={1.75}
                                          />
                                       </a>
                                    </li>
                                 ))}
                              </ul>
                           )}
                        </div>
                     )}
                  </div>
               </aside>
            </div>
         </div>
      </article>
   );
}
