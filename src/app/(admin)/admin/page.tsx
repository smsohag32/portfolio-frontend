/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useGetProjectsQuery } from "@/redux-store/features/project-api";
import { useGetAdminBlogsQuery } from "@/redux-store/features/blog-api";
import {
   ArrowRight,
   ArrowUpDown,
   ArrowUpRight,
   Cpu,
   FileText,
   FolderKanban,
   Globe,
   Loader2,
   Plus,
} from "lucide-react";

export default function AdminOverviewPage() {
   const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery({});
   const { data: posts = [], isLoading: blogsLoading } = useGetAdminBlogsQuery();

   const projects = projectsData?.projects || [];
   const publishedPosts = posts.filter((p) => p.status === "published").length;

   const totalProjects = projects.length;
   const allTechnologies = Array.from(
      new Set(projects.flatMap((p: any) => p.technologies || []).filter(Boolean))
   );
   const liveCount = projects.filter((p: any) => p.link?.live).length;

   const stats = [
      {
         label: "Total projects",
         value: projectsLoading ? "—" : totalProjects,
         note: "Showcased in portfolio",
         icon: FolderKanban,
         href: "/admin/projects",
      },
      {
         label: "Live deployments",
         value: projectsLoading ? "—" : liveCount,
         note: "Active production URLs",
         icon: Globe,
         href: "/admin/projects",
      },
      {
         label: "Published blogs",
         value: blogsLoading ? "—" : publishedPosts,
         note: `${posts.length} total articles`,
         icon: FileText,
         href: "/admin/blogs",
      },
      {
         label: "Technologies",
         value: projectsLoading ? "—" : allTechnologies.length,
         note: "Unique stack tags",
         icon: Cpu,
         href: "/admin/projects",
      },
   ];

   return (
      <div className="mx-auto w-full max-w-[1280px] space-y-10 px-5 py-8 sm:px-6 lg:py-10">
         {/* Clean Studio Header */}
         <div className="flex flex-col gap-5 border-b border-hairline pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
               <p className="kicker">Portfolio Studio</p>
               <h1 className="mt-2 text-[1.875rem] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[2.25rem]">
                  Overview
               </h1>
               <p className="mt-1.5 text-[14.5px] text-fg-muted">
                  Manage featured projects, drag-and-drop display order, and publish articles.
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
               <Link
                  href="/admin/projects/new"
                  className="btn-primary h-9 px-4 text-[13.5px]">
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  New project
               </Link>
               <Link
                  href="/admin/projects"
                  className="btn-secondary h-9 px-4 text-[13.5px]">
                  <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Manage projects
               </Link>
               <Link
                  href="/admin/blogs/new"
                  className="btn-secondary h-9 px-4 text-[13.5px]">
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Write blog
               </Link>
            </div>
         </div>

         {/* KPI Strip */}
         <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((item) => {
               const Icon = item.icon;
               return (
                  <Link
                     key={item.label}
                     href={item.href}
                     className="panel panel-hover flex flex-col justify-between p-5">
                     <div className="flex items-center justify-between gap-2">
                        <dt className="meta">{item.label}</dt>
                        <Icon className="h-4 w-4 text-fg-subtle" strokeWidth={1.75} />
                     </div>
                     <dd className="tnum mt-3 text-[1.75rem] font-semibold tracking-[-0.03em] text-fg sm:text-[2rem]">
                        {item.value}
                     </dd>
                     <span className="mt-1 text-[12px] text-fg-subtle">{item.note}</span>
                  </Link>
               );
            })}
         </dl>

         {/* Current Project Display Order */}
         <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
               <div>
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-fg">
                     Project display order
                  </h2>
                  <p className="mt-0.5 text-[13px] text-fg-muted">
                     Live serial order shown on your public portfolio.
                  </p>
               </div>

               <Link
                  href="/admin/projects"
                  className="btn-secondary h-8 px-3.5 text-[12.5px]">
                  Manage all
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
               </Link>
            </div>

            {projectsLoading ? (
               <div className="flex items-center justify-center py-14 text-fg-muted">
                  <Loader2 className="h-5 w-5 animate-spin" />
               </div>
            ) : projects.length === 0 ? (
               <div className="px-6 py-12 text-center">
                  <p className="text-[14px] text-fg-muted">No projects added yet.</p>
                  <Link
                     href="/admin/projects/new"
                     className="btn-primary mt-4 h-9 px-4 text-[13px]">
                     <Plus className="h-4 w-4" />
                     Create first project
                  </Link>
               </div>
            ) : (
               <ul className="divide-y divide-hairline">
                  {projects.slice(0, 8).map((project: any, index: number) => {
                     const thumbnail =
                        project.image && project.image.length > 0 ? project.image[0] : null;
                     return (
                        <li
                           key={project._id}
                           className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-2/60 sm:px-6">
                           <div className="flex min-w-0 items-center gap-3.5">
                              <span className="meta w-7 shrink-0 text-signal tabular-nums">
                                 {String(index + 1).padStart(2, "0")}
                              </span>

                              <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md border border-hairline bg-surface-2">
                                 {thumbnail && (
                                    <Image
                                       src={thumbnail}
                                       alt={project.name}
                                       fill
                                       sizes="64px"
                                       className="object-cover"
                                    />
                                 )}
                              </div>

                              <div className="min-w-0">
                                 <p className="truncate text-[14.5px] font-medium text-fg">
                                    {project.name}
                                 </p>
                                 <p className="mt-0.5 truncate text-[12.5px] text-fg-muted">
                                    {project.category}
                                    {project.type ? ` · ${project.type}` : ""}
                                 </p>
                              </div>
                           </div>

                           <div className="flex shrink-0 items-center gap-2">
                              {project.link?.live && (
                                 <a
                                    href={project.link.live}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="grid h-8 w-8 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg"
                                    title="Open live deployment">
                                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                                 </a>
                              )}
                              <Link
                                 href={`/portfolio/${project._id}`}
                                 target="_blank"
                                 className="meta hidden rounded-md border border-hairline px-2.5 py-1 transition-colors hover:border-hairline-strong hover:text-fg sm:inline-block">
                                 View
                              </Link>
                           </div>
                        </li>
                     );
                  })}
               </ul>
            )}
         </section>
      </div>
   );
}
