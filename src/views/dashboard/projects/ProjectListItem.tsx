/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Reorder, useDragControls } from "framer-motion";
import {
   ArrowUpRight,
   ChevronDown,
   ChevronUp,
   GripVertical,
   ImageIcon,
   Loader2,
   Pencil,
   Pin,
   Trash2,
   X,
} from "lucide-react";
import {
   useDeleteProjectImageMutation,
   useToggleProjectPinMutation,
} from "@/redux-store/features/project-api";
import { toast } from "sonner";

interface ProjectListItemProps {
   project: any;
   index: number;
   handleEdit: (project: any) => void;
   handleDelete: (id: string) => void;
   isDeleting: boolean;
}

export const ProjectListItem: React.FC<ProjectListItemProps> = ({
   project,
   index,
   handleEdit,
   handleDelete,
   isDeleting,
}) => {
   const dragControls = useDragControls();
   const [isExpanded, setIsExpanded] = useState(false);
   const [deleteProjectImage] = useDeleteProjectImageMutation();
   const [toggleProjectPin, { isLoading: isPinning }] = useToggleProjectPinMutation();
   const [removingImage, setRemovingImage] = useState<string | null>(null);

   const handleTogglePin = async () => {
      try {
         const next = !project.featured;
         await toggleProjectPin({ id: project._id, featured: next }).unwrap();
         toast.success(next ? `"${project.name}" pinned as featured.` : "Project unpinned.");
      } catch {
         toast.error("Failed to update pin status.");
      }
   };

   const handleRemoveImage = async (projectId: string, imageUrl: string) => {
      if (!window.confirm("Remove this image permanently?")) return;
      setRemovingImage(imageUrl);
      try {
         await deleteProjectImage({ projectId, imageUrl }).unwrap();
         toast.success("Image removed.");
      } catch (err: any) {
         toast.error(err?.data?.message || "Failed to remove image.");
      } finally {
         setRemovingImage(null);
      }
   };

   const thumbnail = project.image && project.image.length > 0 ? project.image[0] : null;
   const imageCount = project.image?.length ?? 0;

   return (
      <Reorder.Item
         value={project}
         id={project._id}
         dragListener={false}
         dragControls={dragControls}
         className="panel panel-hover select-none overflow-hidden">
         <div className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center sm:px-4">
            {/* Left: Drag + Serial + Thumbnail + Meta */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
               <button
                  type="button"
                  onPointerDown={(e) => dragControls.start(e)}
                  aria-label="Drag to reorder"
                  title="Drag to reorder"
                  className="touch-none cursor-grab rounded-md p-1.5 text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg active:cursor-grabbing">
                  <GripVertical className="h-4 w-4" />
               </button>

               <span className="meta w-7 shrink-0 text-signal tabular-nums">
                  {String(index + 1).padStart(2, "0")}
               </span>

               <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-2">
                  {thumbnail ? (
                     <Image
                        src={thumbnail}
                        alt={project.name || "Project"}
                        fill
                        sizes="80px"
                        className="object-cover"
                     />
                  ) : (
                     <div className="flex h-full w-full items-center justify-center text-fg-subtle">
                        <ImageIcon className="h-4 w-4" />
                     </div>
                  )}
               </div>

               <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                     <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-fg">
                        {project.name}
                     </h3>
                     {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal-soft px-2 py-0.5 font-mono text-[10.5px] text-signal">
                           <Pin className="h-2.5 w-2.5" />
                           Pinned
                        </span>
                     )}
                     {project.category && (
                        <span className="rounded-md border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-fg-muted">
                           {project.category}
                        </span>
                     )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                     {project.technologies?.slice(0, 4).map((tech: string) => (
                        <span
                           key={tech}
                           className="meta text-[11px] text-fg-subtle">
                           {tech}
                        </span>
                     ))}
                     {project.technologies?.length > 4 && (
                        <span className="meta text-[11px] text-fg-subtle">
                           +{project.technologies.length - 4}
                        </span>
                     )}
                  </div>
               </div>
            </div>

            {/* Right: Actions */}
            <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
               <button
                  type="button"
                  disabled={isPinning}
                  onClick={handleTogglePin}
                  aria-label={project.featured ? "Unpin project" : "Pin as featured project"}
                  title={project.featured ? "Unpin from top of Projects page" : "Pin to top of Projects page"}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11.5px] transition-colors disabled:opacity-50 ${
                     project.featured
                        ? "border-signal/40 bg-signal-soft text-signal hover:border-signal"
                        : "border-hairline text-fg-muted hover:border-hairline-strong hover:bg-surface-2 hover:text-fg"
                  }`}>
                  {isPinning ? (
                     <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                     <Pin className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden md:inline">{project.featured ? "Pinned" : "Pin"}</span>
               </button>
               {project.link?.live && (
                  <a
                     href={project.link.live}
                     target="_blank"
                     rel="noopener noreferrer"
                     title="Open live site"
                     className="grid h-8 w-8 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
                     <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
               )}

               {imageCount > 0 && (
                  <button
                     type="button"
                     onClick={() => setIsExpanded((v) => !v)}
                     className="meta inline-flex h-8 items-center gap-1 rounded-md border border-hairline px-2.5 transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
                     <ImageIcon className="h-3.5 w-3.5" />
                     {imageCount}
                     {isExpanded ? (
                        <ChevronUp className="h-3 w-3" />
                     ) : (
                        <ChevronDown className="h-3 w-3" />
                     )}
                  </button>
               )}

               <button
                  type="button"
                  onClick={() => handleEdit(project)}
                  aria-label="Edit project"
                  title="Edit project"
                  className="grid h-8 w-8 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
                  <Pencil className="h-3.5 w-3.5" />
               </button>

               <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleDelete(project._id)}
                  aria-label="Delete project"
                  title="Delete project"
                  className="grid h-8 w-8 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50">
                  <Trash2 className="h-3.5 w-3.5" />
               </button>
            </div>
         </div>

         {/* Expandable Gallery Images Strip */}
         {isExpanded && imageCount > 0 && (
            <div className="border-t border-hairline bg-surface-2/40 px-4 py-3.5">
               <p className="meta mb-2.5">Gallery images ({imageCount})</p>
               <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {project.image.map((imgUrl: string, i: number) => (
                     <div
                        key={imgUrl + i}
                        className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-hairline bg-surface">
                        <Image
                           src={imgUrl}
                           alt={`${project.name} ${i + 1}`}
                           fill
                           sizes="180px"
                           className="object-cover"
                        />
                        {i === 0 && (
                           <span className="absolute bottom-1.5 left-1.5 rounded bg-fg px-1.5 py-0.5 font-mono text-[10px] text-canvas">
                              Cover
                           </span>
                        )}
                        <button
                           type="button"
                           disabled={removingImage === imgUrl}
                           onClick={() => handleRemoveImage(project._id, imgUrl)}
                           aria-label="Remove image"
                           className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-surface/90 text-fg opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100">
                           {removingImage === imgUrl ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                           ) : (
                              <X className="h-3.5 w-3.5" />
                           )}
                        </button>
                     </div>
                  ))}
               </div>
            </div>
         )}
      </Reorder.Item>
   );
};

export default ProjectListItem;
