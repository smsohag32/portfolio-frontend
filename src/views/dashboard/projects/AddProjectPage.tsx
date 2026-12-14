"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { useCreateProjectMutation } from "@/redux-store/features/project-api";
import {
   ArrowLeft,
   Loader2,
   Plus,
   UploadCloud,
   X,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { TechnologyInput } from "./TechnologyInput";

type ProjectFormData = {
   name: string;
   category: string;
   type: string;
   description: string;
   features: { title: string; details: string }[];
   link: {
      server: string;
      client: string;
      live: string;
   };
};

const categoryPresets = [
   "Web Application",
   "Full Stack",
   "Fintech",
   "Chrome Extension",
   "Open Source",
   "Developer Tool",
];

export const AddProjectPage = () => {
   const router = useRouter();
   const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
   const [selectedImages, setSelectedImages] = useState<File[]>([]);
   const [technologies, setTechnologies] = useState<string[]>([]);
   const fileInputRef = useRef<HTMLInputElement | null>(null);

   const { register, handleSubmit, control, setValue, watch } = useForm<ProjectFormData>({
      defaultValues: {
         name: "",
         category: "Web Application",
         type: "Full-Stack Web Application",
         description: "",
         features: [
            { title: "Core Architecture", details: "" },
            { title: "User Experience", details: "" },
         ],
         link: { server: "", client: "", live: "" },
      },
   });

   const {
      fields: featureFields,
      append: appendFeature,
      remove: removeFeature,
   } = useFieldArray({
      control,
      name: "features",
   });

   const currentCategory = watch("category");
   const descriptionValue = watch("description") || "";

   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
         setSelectedImages((prev) => [...prev, ...Array.from(e.target.files!)]);
      }
   };

   const removeSelectedImage = (index: number) => {
      setSelectedImages((prev) => prev.filter((_, i) => i !== index));
   };

   const onSubmit: SubmitHandler<ProjectFormData> = async (data) => {
      if (technologies.length === 0) {
         toast.error("Please add at least one technology.");
         return;
      }
      if (selectedImages.length === 0) {
         toast.error("Please upload at least one project thumbnail/image.");
         return;
      }

      try {
         const formData = new FormData();
         formData.append("content", JSON.stringify({ ...data, technologies }));
         selectedImages.forEach((image) => formData.append("images", image));

         await createProject(formData).unwrap();
         toast.success("Project published at #1 position.");
         router.push("/admin/projects");
      } catch (err: unknown) {
         const error = err as { data?: { message?: string } };
         toast.error(error?.data?.message || "Failed to create project.");
      }
   };

   return (
      <div className="space-y-8">
         {/* Header */}
         <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
               <Link
                  href="/admin/projects"
                  className="meta inline-flex items-center gap-1.5 transition-colors hover:text-fg">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to projects
               </Link>
               <h1 className="mt-3 text-[1.75rem] font-semibold tracking-[-0.03em] text-fg sm:text-[2rem]">
                  Add new project
               </h1>
               <p className="mt-1 text-[14px] text-fg-muted">
                  New projects are automatically featured at serial #01 on your portfolio.
               </p>
            </div>
         </div>

         {/* 2-Column Studio Form */}
         <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left 8 cols: Details, Features, Links, Stack */}
            <div className="space-y-6 lg:col-span-8">
               {/* Basics */}
               <section className="panel space-y-5 p-6">
                  <h2 className="kicker">Project details</h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                     <div>
                        <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-fg">
                           Project name *
                        </label>
                        <input
                           id="name"
                           required
                           placeholder="e.g. PaperFlow AI"
                           className="field h-10 text-[14px]"
                           {...register("name", { required: true })}
                        />
                     </div>
                     <div>
                        <label htmlFor="type" className="mb-1.5 block text-[13px] font-medium text-fg">
                           Type / Subtitle *
                        </label>
                        <input
                           id="type"
                           required
                           placeholder="e.g. AI & Document Productivity Suite"
                           className="field h-10 text-[14px]"
                           {...register("type", { required: true })}
                        />
                     </div>
                  </div>

                  <div>
                     <label htmlFor="category" className="mb-1.5 block text-[13px] font-medium text-fg">
                        Category *
                     </label>
                     <input
                        id="category"
                        required
                        placeholder="e.g. Web Application"
                        className="field h-10 text-[14px]"
                        {...register("category", { required: true })}
                     />
                     <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {categoryPresets.map((preset) => (
                           <button
                              key={preset}
                              type="button"
                              onClick={() => setValue("category", preset)}
                              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                                 currentCategory === preset
                                    ? "border-signal bg-signal-soft text-fg"
                                    : "border-hairline bg-surface-2 text-fg-muted hover:text-fg"
                              }`}>
                              {preset}
                           </button>
                        ))}
                     </div>
                  </div>

                  <div>
                     <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="description" className="text-[13px] font-medium text-fg">
                           Summary *
                        </label>
                        <span className="meta tabular-nums">{descriptionValue.length} / 500</span>
                     </div>
                     <textarea
                        id="description"
                        required
                        rows={4}
                        maxLength={500}
                        placeholder="Concise overview of what the product solves, architecture highlights, and impact…"
                        className="field text-[14px]"
                        {...register("description", { required: true })}
                     />
                  </div>
               </section>

               {/* Key Capabilities */}
               <section className="panel space-y-4 p-6">
                  <div className="flex items-center justify-between gap-2">
                     <h2 className="kicker">Key capabilities</h2>
                     <button
                        type="button"
                        onClick={() => appendFeature({ title: "", details: "" })}
                        className="btn-secondary h-8 px-3 text-[12px]">
                        <Plus className="h-3.5 w-3.5" />
                        Add item
                     </button>
                  </div>

                  <div className="space-y-3">
                     {featureFields.map((field, index) => (
                        <div
                           key={field.id}
                           className="grid grid-cols-1 gap-2.5 rounded-lg border border-hairline bg-surface-2/40 p-3 sm:grid-cols-[1fr_1.6fr_auto]">
                           <input
                              {...register(`features.${index}.title` as const, { required: true })}
                              placeholder="Capability title"
                              className="field h-9 text-[13.5px]"
                           />
                           <input
                              {...register(`features.${index}.details` as const, { required: true })}
                              placeholder="Concise description of what it does"
                              className="field h-9 text-[13.5px]"
                           />
                           <button
                              type="button"
                              onClick={() => removeFeature(index)}
                              aria-label="Remove capability"
                              className="grid h-9 w-9 place-items-center rounded-lg border border-hairline text-fg-muted transition-colors hover:border-destructive/40 hover:text-destructive">
                              <X className="h-4 w-4" />
                           </button>
                        </div>
                     ))}
                  </div>
               </section>

               {/* Links & Tech Stack */}
               <section className="panel space-y-5 p-6">
                  <h2 className="kicker">Links & stack</h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                        Technologies *
                     </label>
                     <TechnologyInput
                        technologies={technologies}
                        setTechnologies={setTechnologies}
                     />
                  </div>
               </section>
            </div>

            {/* Right 4 cols: Sticky Media Upload + Publish */}
            <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-[76px]">
               <div className="panel space-y-4 p-5">
                  <div className="flex items-center justify-between">
                     <h2 className="kicker">Media & mockup</h2>
                     <span className="meta tabular-nums">{selectedImages.length} selected</span>
                  </div>

                  <div
                     onClick={() => fileInputRef.current?.click()}
                     className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-hairline-strong bg-surface-2/50 px-4 py-8 text-center transition-colors hover:border-fg-subtle">
                     <UploadCloud className="h-6 w-6 text-fg-subtle" strokeWidth={1.75} />
                     <p className="mt-2.5 text-[13.5px] font-medium text-fg">
                        Upload screenshots
                     </p>
                     <p className="mt-1 text-[12px] text-fg-subtle">
                        First image becomes the 16:9 cover thumbnail
                     </p>
                  </div>

                  <input
                     type="file"
                     accept="image/*"
                     multiple
                     ref={fileInputRef}
                     className="hidden"
                     onChange={handleImageChange}
                  />

                  {selectedImages.length > 0 && (
                     <div className="grid grid-cols-2 gap-2.5">
                        {selectedImages.map((file, idx) => (
                           <div
                              key={idx}
                              className="relative aspect-[16/10] overflow-hidden rounded-lg border border-hairline bg-surface-2">
                              <Image
                                 src={URL.createObjectURL(file)}
                                 alt={`Upload ${idx + 1}`}
                                 fill
                                 className="object-cover"
                              />
                              {idx === 0 && (
                                 <span className="absolute bottom-1 left-1 rounded bg-fg px-1.5 py-0.5 font-mono text-[9.5px] text-canvas">
                                    Cover
                                 </span>
                              )}
                              <button
                                 type="button"
                                 onClick={() => removeSelectedImage(idx)}
                                 aria-label="Remove image"
                                 className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-surface/90 text-fg hover:text-destructive">
                                 <X className="h-3 w-3" />
                              </button>
                           </div>
                        ))}
                     </div>
                  )}
               </div>

               <div className="panel space-y-3 p-5">
                  <button
                     type="submit"
                     disabled={isCreating}
                     className="btn-primary h-10 w-full justify-center disabled:opacity-60">
                     {isCreating ? (
                        <>
                           <Loader2 className="h-4 w-4 animate-spin" />
                           Publishing…
                        </>
                     ) : (
                        "Publish project"
                     )}
                  </button>
                  <Link
                     href="/admin/projects"
                     className="btn-secondary h-9 w-full justify-center text-[13px]">
                     Cancel
                  </Link>
               </div>
            </aside>
         </form>
      </div>
   );
};

export default AddProjectPage;
