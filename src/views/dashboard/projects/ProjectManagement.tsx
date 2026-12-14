"use client";

import React, { useState, useEffect, useRef } from "react";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import {
   useGetProjectsQuery,
   useCreateProjectMutation,
   useUpdateProjectMutation,
   useDeleteProjectMutation,
   useDeleteProjectImageMutation,
   useReorderProjectsMutation,
} from "@/redux-store/features/project-api";
import Link from "next/link";
import {
   Loader2,
   Plus,
   X,
   LayoutList,
   LayoutGrid,
   ArrowUpDown,
   Search,
   UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import PModal from "@/components/modal/PModal";
import Image from "next/image";
import { Reorder } from "framer-motion";
import { TechnologyInput } from "./TechnologyInput";
import ProjectCard from "./ProjectCard";
import ProjectListItem from "./ProjectListItem";

type ProjectFormData = {
   _id: string;
   name: string;
   category: string;
   type: string;
   description: string;
   image: string[];
   serial?: number;
   features: { title: string; details: string }[];
   link: {
      server: string;
      client: string;
      live: string;
   };
   technologies: string[];
};

const ProjectManagement = () => {
   const { data: projects, isLoading, isError, error } = useGetProjectsQuery({});
   const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
   const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
   const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();
   const [deleteProjectImage] = useDeleteProjectImageMutation();
   const [reorderProjects, { isLoading: isReorderingApi }] = useReorderProjectsMutation();

   const [projectList, setProjectList] = useState<ProjectFormData[]>([]);
   const [removingImage, setRemovingImage] = useState<string | null>(null);
   const [search, setSearch] = useState("");
   const [viewMode, setViewMode] = useState<"list" | "card">("list");
   const [isSavingOrder, setIsSavingOrder] = useState(false);
   const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

   const [selectedImage, setSelectedImage] = useState<File[]>([]);
   const fileInputRef = useRef<HTMLInputElement | null>(null);

   const [isDialogOpen, setIsDialogOpen] = useState(false);
   const [editingProject, setEditingProject] = useState<ProjectFormData | null>(null);

   const { register, handleSubmit, reset, setValue, control } = useForm<ProjectFormData>();
   const {
      fields: featureFields,
      append: appendFeature,
      remove: removeFeature,
   } = useFieldArray({
      control,
      name: "features",
   });

   const [technologies, setTechnologies] = useState<string[]>([]);

   useEffect(() => {
      if (projects?.projects) {
         setProjectList(projects.projects);
      }
   }, [projects]);

   const handleReorder = (newOrder: ProjectFormData[]) => {
      setProjectList(newOrder);

      if (saveTimeoutRef.current) {
         clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
         try {
            setIsSavingOrder(true);
            const projectIds = newOrder.map((p) => p._id);
            await reorderProjects({ projectIds }).unwrap();
            toast.success("Display order saved.");
         } catch {
            toast.error("Failed to save project display order.");
         } finally {
            setIsSavingOrder(false);
         }
      }, 500);
   };

   const handleImageSelect = () => fileInputRef.current?.click();

   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
         setSelectedImage((prev) => [...prev, ...Array.from(e.target.files!)]);
      }
   };

   useEffect(() => {
      if (editingProject) {
         Object.entries(editingProject).forEach(([key, value]) => {
            setValue(key as keyof ProjectFormData, value);
         });
         setTechnologies(editingProject.technologies || []);
      } else {
         reset({
            name: "",
            category: "",
            type: "",
            description: "",
            features: [{ title: "", details: "" }],
            link: { server: "", client: "", live: "" },
            technologies: [],
         });
         setTechnologies([]);
      }
   }, [editingProject, setValue, reset]);

   const onSubmit: SubmitHandler<ProjectFormData> = async (data) => {
      try {
         const formData = new FormData();
         const projectData = { ...data, technologies };
         formData.append("content", JSON.stringify(projectData));
         if (selectedImage.length > 0) {
            selectedImage.forEach((image) => formData.append("images", image));
         }

         if (editingProject) {
            await updateProject({ id: editingProject._id, formData }).unwrap();
            toast.success("Project updated.");
         } else {
            await createProject(formData).unwrap();
            toast.success("Project created and placed #1.");
         }
         handleClose();
      } catch {
         toast.error("Could not save project.");
      }
   };

   const handleEdit = (project: ProjectFormData) => {
      setEditingProject(project);
      setIsDialogOpen(true);
   };

   const handleDelete = async (id: string) => {
      if (!window.confirm("Delete this project permanently?")) return;
      try {
         await deleteProject(id).unwrap();
         toast.success("Project deleted.");
      } catch {
         toast.error("Could not delete project.");
      }
   };

   const handleRemoveExistingImage = async (imageUrl: string) => {
      if (!editingProject) return;
      if (!window.confirm("Remove this image permanently?")) return;
      setRemovingImage(imageUrl);
      try {
         await deleteProjectImage({ projectId: editingProject._id, imageUrl }).unwrap();
         setEditingProject((prev) =>
            prev ? { ...prev, image: (prev.image || []).filter((u) => u !== imageUrl) } : prev
         );
         toast.success("Image removed.");
      } catch {
         toast.error("Failed to remove image.");
      } finally {
         setRemovingImage(null);
      }
   };

   const handleClose = () => {
      setIsDialogOpen(false);
      setEditingProject(null);
      setSelectedImage([]);
      setTechnologies([]);
      reset();
   };

   const query = search.trim().toLowerCase();
   const filteredList = query
      ? projectList.filter(
           (p) =>
              p.name?.toLowerCase().includes(query) ||
              p.category?.toLowerCase().includes(query) ||
              p.type?.toLowerCase().includes(query) ||
              p.technologies?.some((t) => t.toLowerCase().includes(query))
        )
      : projectList;

   if (isLoading) {
      return (
         <div className="flex min-h-[50vh] items-center justify-center text-fg-muted">
            <Loader2 className="h-5 w-5 animate-spin" />
         </div>
      );
   }

   if (isError) {
      return (
         <div className="panel p-6 text-[14px] text-destructive">
            Failed to load projects: {String(error)}
         </div>
      );
   }

   return (
      <div className="space-y-7">
         {/* Header */}
         <div className="flex flex-col gap-5 border-b border-hairline pb-6 md:flex-row md:items-end md:justify-between">
            <div>
               <div className="flex items-center gap-2.5">
                  <p className="kicker">Portfolio</p>
                  <span className="meta rounded-md border border-hairline bg-surface-2 px-2 py-0.5 tabular-nums">
                     {projectList.length} total
                  </span>
               </div>
               <h1 className="mt-2 text-[1.75rem] font-semibold tracking-[-0.03em] text-fg sm:text-[2rem]">
                  Projects
               </h1>
               <p className="mt-1 text-[14px] text-fg-muted">
                  Drag rows to reorder public serials, inspect gallery images, or edit project details.
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
               <button
                  type="button"
                  onClick={() => {
                     setEditingProject(null);
                     setIsDialogOpen(true);
                  }}
                  className="btn-secondary h-9 px-3.5 text-[13px]">
                  <Plus className="h-3.5 w-3.5" />
                  Quick add
               </button>
               <Link
                  href="/admin/projects/new"
                  className="btn-primary h-9 px-4 text-[13px]">
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  Add project
               </Link>
            </div>
         </div>

         {/* Toolbar: Search + View Switch + Reorder Status */}
         <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
               <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
               <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter projects or tech…"
                  className="field h-9 pl-9 text-[13.5px]"
               />
            </div>

            <div className="flex flex-wrap items-center gap-3">
               {viewMode === "list" && !query && (
                  <span className="meta inline-flex items-center gap-1.5">
                     {isSavingOrder || isReorderingApi ? (
                        <>
                           <Loader2 className="h-3.5 w-3.5 animate-spin text-signal" />
                           <span className="text-signal">Saving order…</span>
                        </>
                     ) : (
                        <>
                           <ArrowUpDown className="h-3.5 w-3.5" />
                           Drag handle to reorder
                        </>
                     )}
                  </span>
               )}

               <div className="inline-flex items-center rounded-lg border border-hairline bg-surface p-0.5">
                  <button
                     type="button"
                     onClick={() => setViewMode("list")}
                     className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12.5px] font-medium transition-colors ${
                        viewMode === "list"
                           ? "bg-surface-2 text-fg"
                           : "text-fg-muted hover:text-fg"
                     }`}>
                     <LayoutList className="h-3.5 w-3.5" />
                     List
                  </button>
                  <button
                     type="button"
                     onClick={() => setViewMode("card")}
                     className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12.5px] font-medium transition-colors ${
                        viewMode === "card"
                           ? "bg-surface-2 text-fg"
                           : "text-fg-muted hover:text-fg"
                     }`}>
                     <LayoutGrid className="h-3.5 w-3.5" />
                     Cards
                  </button>
               </div>
            </div>
         </div>

         {/* Edit / Quick Add Modal */}
         <PModal
            isOpen={isDialogOpen}
            size="900px"
            title={editingProject ? `Edit — ${editingProject.name}` : "Add New Project"}
            handleClose={handleClose}>
            <form
               onSubmit={handleSubmit(onSubmit)}
               className="space-y-5">
               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                     <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-fg">
                        Project name
                     </label>
                     <input
                        id="name"
                        placeholder="e.g. PaperFlow AI"
                        className="field h-10 text-[14px]"
                        {...register("name", { required: true })}
                     />
                  </div>
                  <div>
                     <label htmlFor="category" className="mb-1.5 block text-[13px] font-medium text-fg">
                        Category
                     </label>
                     <input
                        id="category"
                        placeholder="e.g. Web Application, Chrome Extension"
                        className="field h-10 text-[14px]"
                        {...register("category", { required: true })}
                     />
                  </div>
               </div>

               <div>
                  <label htmlFor="type" className="mb-1.5 block text-[13px] font-medium text-fg">
                     Project type
                  </label>
                  <input
                     id="type"
                     placeholder="e.g. AI & Document Productivity Suite"
                     className="field h-10 text-[14px]"
                     {...register("type", { required: true })}
                  />
               </div>

               <div>
                  <label htmlFor="description" className="mb-1.5 block text-[13px] font-medium text-fg">
                     Description
                  </label>
                  <textarea
                     id="description"
                     rows={3}
                     maxLength={500}
                     placeholder="Concise summary of the product and architecture…"
                     className="field text-[14px]"
                     {...register("description", { required: true })}
                  />
               </div>

               <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                     <span className="text-[13px] font-medium text-fg">Key features</span>
                     <button
                        type="button"
                        onClick={() => appendFeature({ title: "", details: "" })}
                        className="btn-secondary h-7 px-2.5 text-[12px]">
                        <Plus className="h-3 w-3" />
                        Add feature
                     </button>
                  </div>
                  {featureFields.map((field, index) => (
                     <div key={field.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                        <input
                           {...register(`features.${index}.title` as const)}
                           placeholder="Feature title"
                           className="field h-9 text-[13.5px]"
                        />
                        <input
                           {...register(`features.${index}.details` as const)}
                           placeholder="Feature details"
                           className="field h-9 text-[13.5px]"
                        />
                        <button
                           type="button"
                           onClick={() => removeFeature(index)}
                           aria-label="Remove feature"
                           className="grid h-9 w-9 place-items-center rounded-lg border border-hairline text-fg-muted transition-colors hover:border-destructive/40 hover:text-destructive">
                           <X className="h-4 w-4" />
                        </button>
                     </div>
                  ))}
               </div>

               <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                     <label className="mb-1.5 block text-[12.5px] font-medium text-fg-muted">
                        Live URL
                     </label>
                     <input
                        {...register("link.live")}
                        placeholder="https://…"
                        className="field h-9 text-[13.5px]"
                     />
                  </div>
                  <div>
                     <label className="mb-1.5 block text-[12.5px] font-medium text-fg-muted">
                        Client / Source repo
                     </label>
                     <input
                        {...register("link.client")}
                        placeholder="https://github.com/…"
                        className="field h-9 text-[13.5px]"
                     />
                  </div>
                  <div>
                     <label className="mb-1.5 block text-[12.5px] font-medium text-fg-muted">
                        Server repo
                     </label>
                     <input
                        {...register("link.server")}
                        placeholder="https://github.com/…"
                        className="field h-9 text-[13.5px]"
                     />
                  </div>
               </div>

               <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-fg">
                     Technologies
                  </label>
                  <TechnologyInput
                     technologies={technologies}
                     setTechnologies={setTechnologies}
                  />
               </div>

               {editingProject && editingProject.image?.length > 0 && (
                  <div>
                     <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[13px] font-medium text-fg">
                           Existing gallery images ({editingProject.image.length})
                        </span>
                        <span className="meta">Hover to remove</span>
                     </div>
                     <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {editingProject.image.map((imgUrl, idx) => (
                           <div
                              key={imgUrl + idx}
                              className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-hairline bg-surface-2">
                              <Image
                                 fill
                                 src={imgUrl}
                                 alt={`Existing ${idx + 1}`}
                                 sizes="160px"
                                 className="object-cover"
                              />
                              {idx === 0 && (
                                 <span className="absolute bottom-1 left-1 rounded bg-fg px-1.5 py-0.5 font-mono text-[9.5px] text-canvas">
                                    Cover
                                 </span>
                              )}
                              <button
                                 type="button"
                                 disabled={removingImage === imgUrl}
                                 onClick={() => handleRemoveExistingImage(imgUrl)}
                                 aria-label="Remove existing image"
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

               <div>
                  <label htmlFor="image" className="mb-1.5 block text-[13px] font-medium text-fg">
                     Upload additional images
                  </label>
                  <div
                     onClick={handleImageSelect}
                     className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-hairline-strong bg-surface-2/50 p-5 text-center transition-colors hover:border-fg-subtle">
                     <UploadCloud className="h-5 w-5 text-fg-subtle" />
                     <p className="mt-2 text-[13px] text-fg-muted">
                        Click to choose new screenshots or mockups
                     </p>
                  </div>

                  {selectedImage.length > 0 && (
                     <div className="mt-3 grid grid-cols-3 gap-2.5">
                        {selectedImage.map((image, index) => (
                           <div
                              key={index}
                              className="relative aspect-[16/10] overflow-hidden rounded-lg border border-hairline bg-surface-2">
                              <Image
                                 fill
                                 src={URL.createObjectURL(image)}
                                 alt={`Preview ${index + 1}`}
                                 className="object-cover"
                              />
                              <button
                                 type="button"
                                 onClick={() =>
                                    setSelectedImage((prev) => prev.filter((_, i) => i !== index))
                                 }
                                 className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-surface/90 text-fg hover:text-destructive">
                                 <X className="h-3.5 w-3.5" />
                              </button>
                           </div>
                        ))}
                     </div>
                  )}

                  <input
                     id="image"
                     type="file"
                     accept="image/*"
                     multiple
                     ref={fileInputRef}
                     className="hidden"
                     onChange={handleImageChange}
                  />
               </div>

               <div className="flex items-center justify-end gap-2.5 border-t border-hairline pt-4">
                  <button
                     type="button"
                     onClick={handleClose}
                     className="btn-secondary h-9 px-4 text-[13px]">
                     Cancel
                  </button>
                  <button
                     type="submit"
                     disabled={isCreating || isUpdating}
                     className="btn-primary h-9 px-5 text-[13px] disabled:opacity-60">
                     {isCreating || isUpdating ? (
                        <>
                           <Loader2 className="h-4 w-4 animate-spin" />
                           Saving…
                        </>
                     ) : (
                        "Save changes"
                     )}
                  </button>
               </div>
            </form>
         </PModal>

         {/* Content */}
         {filteredList.length === 0 ? (
            <div className="panel p-12 text-center">
               <p className="text-[14.5px] text-fg-muted">
                  {query ? "No projects match your search." : "No projects yet."}
               </p>
            </div>
         ) : viewMode === "list" ? (
            <Reorder.Group
               axis="y"
               values={filteredList}
               onReorder={query ? () => {} : handleReorder}
               className="space-y-2.5">
               {filteredList.map((project, index) => (
                  <ProjectListItem
                     key={project._id}
                     project={project}
                     index={index}
                     handleEdit={handleEdit}
                     handleDelete={handleDelete}
                     isDeleting={isDeleting}
                  />
               ))}
            </Reorder.Group>
         ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
               {filteredList.map((project) => (
                  <ProjectCard
                     key={project._id}
                     project={project}
                     handleEdit={handleEdit}
                     handleDelete={handleDelete}
                     isDeleting={isDeleting}
                  />
               ))}
            </div>
         )}
      </div>
   );
};

export default ProjectManagement;
