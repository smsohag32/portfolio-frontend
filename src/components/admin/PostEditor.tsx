"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { renderMarkdown } from "@/lib/blog/markdown";
import {
   BLOG_CATEGORIES,
   VECTOR_COVERS,
   readingTimeOf,
   slugify,
   type BlogCover,
   type BlogPost,
} from "@/lib/blog/types";
import { COVER_LABELS, VectorCover } from "@/components/blog/covers";
import BlogCoverView from "@/components/blog/BlogCover";
import {
   apiErrorMessage,
   useCreateBlogMutation,
   useDeleteBlogMutation,
   useUpdateBlogMutation,
   useUploadBlogImageMutation,
   type BlogInput,
} from "@/redux-store/features/blog-api";
import ConfirmDialog from "./ConfirmDialog";
import { StatusPill } from "./BlogTable";

const EMPTY: BlogInput = {
   title: "",
   slug: "",
   excerpt: "",
   content: "",
   category: BLOG_CATEGORIES[0],
   tags: [],
   cover: { kind: "vector", vector: "blueprint" },
   status: "draft",
   featured: false,
};

const EXCERPT_MAX = 320;
type View = "write" | "split" | "preview";
type Errors = Partial<Record<"title" | "slug" | "excerpt" | "category", string>>;

function toInput(p?: BlogPost): BlogInput {
   if (!p) return EMPTY;
   return {
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content ?? "",
      category: p.category,
      tags: p.tags ?? [],
      cover: p.cover ?? EMPTY.cover,
      status: p.status,
      featured: p.featured,
   };
}

function validate(v: BlogInput): Errors {
   const e: Errors = {};
   if (!v.title.trim()) e.title = "Add a title.";
   if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug)) e.slug = "Use lowercase letters, numbers and hyphens.";
   if (!v.excerpt.trim()) e.excerpt = "Add a one or two sentence summary.";
   else if (v.excerpt.length > EXCERPT_MAX) e.excerpt = `Keep it under ${EXCERPT_MAX} characters.`;
   if (!v.category.trim()) e.category = "Pick a category.";
   return e;
}

export default function PostEditor({ post }: { post?: BlogPost }) {
   const router = useRouter();
   const isNew = !post;
   const [initial, setInitial] = useState(() => toInput(post));
   const [form, setForm] = useState(initial);
   const [slugTouched, setSlugTouched] = useState(!isNew);
   const [errors, setErrors] = useState<Errors>({});
   const [view, setView] = useState<View>("split");
   const [confirmDelete, setConfirmDelete] = useState(false);

   const [createBlog, { isLoading: creating }] = useCreateBlogMutation();
   const [updateBlog, { isLoading: updating }] = useUpdateBlogMutation();
   const [deleteBlog, { isLoading: deleting }] = useDeleteBlogMutation();
   const saving = creating || updating;

   const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);
   const readingTime = useMemo(() => readingTimeOf(form.content), [form.content]);

   const set = <K extends keyof BlogInput>(key: K, value: BlogInput[K]) => {
      setForm((f) => ({ ...f, [key]: value }));
      if (errors[key as keyof Errors]) setErrors((e) => ({ ...e, [key]: undefined }));
   };

   const onTitle = (title: string) => {
      setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));
      if (errors.title) setErrors((e) => ({ ...e, title: undefined, slug: undefined }));
   };

   const save = useCallback(
      async (override?: Partial<BlogInput>) => {
         const next = { ...form, ...override };
         const found = validate(next);
         setErrors(found);
         if (Object.keys(found).length) {
            toast.error("Fix the highlighted fields before saving.");
            return;
         }
         try {
            if (isNew) {
               const created = await createBlog(next).unwrap();
               setInitial(next);
               toast.success(next.status === "published" ? "Post published" : "Draft saved");
               router.replace(`/admin/blogs/${created._id}`);
            } else {
               const updated = await updateBlog({ id: post!._id, body: next }).unwrap();
               const synced = toInput(updated);
               setInitial(synced);
               setForm(synced);
               toast.success(next.status === "published" ? "Saved and live" : "Draft saved");
            }
         } catch (e) {
            toast.error(apiErrorMessage(e));
         }
      },
      [form, isNew, createBlog, updateBlog, post, router]
   );

   // ⌘/Ctrl + S
   useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
         if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            if (!saving) save();
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [save, saving]);

   // Warn before leaving with unsaved work.
   useEffect(() => {
      if (!dirty) return;
      const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
      window.addEventListener("beforeunload", onBeforeUnload);
      return () => window.removeEventListener("beforeunload", onBeforeUnload);
   }, [dirty]);

   const remove = async () => {
      try {
         await deleteBlog(post!._id).unwrap();
         setInitial(form); // clear dirty so navigation isn't blocked
         toast.success("Post deleted");
         router.push("/admin/blogs");
      } catch (e) {
         toast.error(apiErrorMessage(e));
      }
   };

   const publishLabel = form.status === "published" ? (isNew ? "Publish" : "Update") : "Save draft";

   return (
      <div className="pb-24">
         {/* Action bar */}
         <div className="sticky top-14 z-30 border-b border-hairline bg-[color-mix(in_srgb,var(--canvas)_90%,transparent)] backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-5">
               <Link
                  href="/admin/blogs"
                  className="meta hover:text-fg">
                  ← Posts
               </Link>
               <span className="meta hidden truncate sm:inline">/ {isNew ? "New post" : form.title || "Untitled"}</span>
               <StatusPill status={form.status} />
               {dirty && <span className="meta hidden md:inline">Unsaved changes</span>}

               <div className="ml-auto flex items-center gap-2">
                  {!isNew && post?.status === "published" && (
                     <Link
                        href={`/blogs/${post.slug}`}
                        target="_blank"
                        className="btn-ghost hidden h-8 px-3 text-[13px] sm:inline-flex">
                        View live ↗
                     </Link>
                  )}
                  {!isNew && (
                     <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="btn-ghost h-8 px-3 text-[13px] hover:text-destructive">
                        Delete
                     </button>
                  )}
                  <button
                     type="button"
                     disabled={saving}
                     onClick={() => save()}
                     className="btn-primary h-8 px-4 text-[13px] disabled:opacity-60"
                     title="Save (Ctrl/⌘ + S)">
                     {saving ? "Saving…" : publishLabel}
                  </button>
               </div>
            </div>
         </div>

         <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 pt-8 xl:grid-cols-[minmax(0,1fr)_320px]">
            {/* Main column */}
            <div className="min-w-0">
               <label
                  htmlFor="post-title"
                  className="sr-only">
                  Title
               </label>
               <textarea
                  id="post-title"
                  rows={1}
                  value={form.title}
                  onChange={(e) => onTitle(e.target.value)}
                  placeholder="Post title"
                  className="w-full resize-none bg-transparent text-[2rem] font-semibold leading-tight tracking-[-0.03em] text-fg outline-none placeholder:text-fg-subtle sm:text-[2.5rem] [field-sizing:content]"
               />
               {errors.title && <FieldError>{errors.title}</FieldError>}

               <label
                  htmlFor="post-excerpt"
                  className="mt-4 block">
                  <span className="sr-only">Excerpt</span>
                  <textarea
                     id="post-excerpt"
                     rows={2}
                     value={form.excerpt}
                     onChange={(e) => set("excerpt", e.target.value)}
                     placeholder="One or two sentences that sell the article. Shown on cards and in search results."
                     className="w-full resize-none bg-transparent text-[17px] leading-[1.6] text-fg-muted outline-none placeholder:text-fg-subtle [field-sizing:content]"
                  />
               </label>
               <div className="flex justify-between">
                  {errors.excerpt ? <FieldError>{errors.excerpt}</FieldError> : <span />}
                  <span
                     className={cn("meta", form.excerpt.length > EXCERPT_MAX && "text-destructive")}>
                     {form.excerpt.length}/{EXCERPT_MAX}
                  </span>
               </div>

               <MarkdownWorkspace
                  value={form.content}
                  onChange={(v) => set("content", v)}
                  view={view}
                  setView={setView}
                  readingTime={readingTime}
               />
            </div>

            {/* Settings sidebar */}
            <aside className="space-y-8 xl:sticky xl:top-[7.5rem] xl:max-h-[calc(100vh-8.5rem)] xl:self-start xl:overflow-y-auto xl:pb-4">
               <Section title="Publishing">
                  <div className="grid grid-cols-2 rounded-lg border border-hairline p-0.5">
                     {(["draft", "published"] as const).map((s) => (
                        <button
                           key={s}
                           type="button"
                           aria-pressed={form.status === s}
                           onClick={() => set("status", s)}
                           className={cn(
                              "h-8 rounded-md text-[13px] font-medium transition-colors",
                              form.status === s ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg"
                           )}>
                           {s === "draft" ? "Draft" : "Published"}
                        </button>
                     ))}
                  </div>
                  <label className="mt-4 flex items-center justify-between gap-4">
                     <span>
                        <span className="block text-[14px] font-medium text-fg">Featured</span>
                        <span className="meta">Leads the blog and home page</span>
                     </span>
                     <Switch
                        checked={form.featured}
                        onCheckedChange={(v) => set("featured", v)}
                     />
                  </label>
                  {post?.publishedAt && (
                     <p className="meta mt-4">
                        First published {new Date(post.publishedAt).toISOString().slice(0, 10)}
                     </p>
                  )}
               </Section>

               <Section title="URL">
                  <div className="flex items-center rounded-lg border border-hairline-strong bg-surface focus-within:border-signal">
                     <span className="pl-3 font-mono text-[12px] text-fg-subtle">/blogs/</span>
                     <input
                        aria-label="Slug"
                        value={form.slug}
                        onChange={(e) => {
                           setSlugTouched(true);
                           set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                        }}
                        className="h-9 min-w-0 flex-1 bg-transparent pr-3 font-mono text-[12.5px] text-fg outline-none"
                     />
                  </div>
                  {errors.slug && <FieldError>{errors.slug}</FieldError>}
                  {slugTouched && (
                     <button
                        type="button"
                        onClick={() => {
                           setSlugTouched(false);
                           set("slug", slugify(form.title));
                        }}
                        className="meta mt-2 hover:text-fg">
                        Regenerate from title
                     </button>
                  )}
               </Section>

               <Section title="Classification">
                  <label
                     htmlFor="post-category"
                     className="mb-2 block text-[13px] font-medium text-fg">
                     Category
                  </label>
                  <input
                     id="post-category"
                     list="blog-categories"
                     value={form.category}
                     onChange={(e) => set("category", e.target.value)}
                     className="field h-9 py-0 text-sm"
                  />
                  <datalist id="blog-categories">
                     {BLOG_CATEGORIES.map((c) => (
                        <option
                           key={c}
                           value={c}
                        />
                     ))}
                  </datalist>
                  {errors.category && <FieldError>{errors.category}</FieldError>}

                  <p className="mb-2 mt-5 text-[13px] font-medium text-fg">Tags</p>
                  <TagInput
                     value={form.tags}
                     onChange={(t) => set("tags", t)}
                  />

                  <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
                     <span className="text-[13px] font-medium text-fg">Reading time</span>
                     <span className="meta text-fg">{readingTime} min · auto</span>
                  </div>
               </Section>

               <Section title="Cover">
                  <CoverPicker
                     value={form.cover}
                     title={form.title}
                     onChange={(c) => set("cover", c)}
                  />
               </Section>
            </aside>
         </div>

         <ConfirmDialog
            open={confirmDelete}
            onOpenChange={setConfirmDelete}
            title="Delete this post?"
            description="It will be removed permanently, including from the public blog. This can't be undone."
            busy={deleting}
            onConfirm={remove}
         />
      </div>
   );
}

/* ── Markdown workspace ─────────────────────────────────────────── */

type Action = { label: string; title: string; run: (ta: HTMLTextAreaElement) => [string, number, number] };

function wrap(before: string, after = before, placeholder = "text"): Action["run"] {
   return (ta) => {
      const { selectionStart: s, selectionEnd: e, value } = ta;
      const sel = value.slice(s, e) || placeholder;
      const next = value.slice(0, s) + before + sel + after + value.slice(e);
      return [next, s + before.length, s + before.length + sel.length];
   };
}

function block(text: string, cursorOffset?: number): Action["run"] {
   return (ta) => {
      const { selectionStart: s, value } = ta;
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const needsBreak = lineStart !== s || (s > 0 && value[s - 1] !== "\n");
      const prefix = needsBreak ? "\n\n" : s > 0 && value.slice(0, s).endsWith("\n\n") ? "" : s > 0 ? "\n" : "";
      const insert = prefix + text;
      const next = value.slice(0, s) + insert + value.slice(s);
      const pos = s + prefix.length + (cursorOffset ?? text.length);
      return [next, pos, pos];
   };
}

function linePrefix(prefix: string): Action["run"] {
   return (ta) => {
      const { selectionStart: s, selectionEnd: e, value } = ta;
      const start = value.lastIndexOf("\n", s - 1) + 1;
      const lines = value.slice(start, e).split("\n").map((l) => prefix + l);
      const replaced = lines.join("\n");
      const next = value.slice(0, start) + replaced + value.slice(e);
      return [next, start + prefix.length, start + replaced.length];
   };
}

const ACTIONS: Action[] = [
   { label: "H2", title: "Heading", run: linePrefix("## ") },
   { label: "H3", title: "Subheading", run: linePrefix("### ") },
   { label: "B", title: "Bold (Ctrl+B)", run: wrap("**", "**", "bold") },
   { label: "I", title: "Italic (Ctrl+I)", run: wrap("_", "_", "italic") },
   { label: "Link", title: "Link (Ctrl+K)", run: wrap("[", "](https://)", "label") },
   { label: "`code`", title: "Inline code", run: wrap("`", "`", "code") },
   { label: "List", title: "Bulleted list", run: linePrefix("- ") },
   { label: "Quote", title: "Quote", run: linePrefix("> ") },
   { label: "Note", title: "Callout", run: block("> [!NOTE]\n> ", 12) },
   { label: "{ }", title: "Code block", run: block('```ts title="example.ts"\n\n```\n', 25) },
];

function MarkdownWorkspace({
   value,
   onChange,
   view,
   setView,
   readingTime,
}: {
   value: string;
   onChange: (v: string) => void;
   view: View;
   setView: (v: View) => void;
   readingTime: number;
}) {
   const ta = useRef<HTMLTextAreaElement>(null);
   const fileInput = useRef<HTMLInputElement>(null);
   const [upload, { isLoading: uploading }] = useUploadBlogImageMutation();
   const deferred = useDeferredValue(value);
   const preview = useMemo(() => renderMarkdown(deferred), [deferred]);
   const words = useMemo(() => value.split(/\s+/).filter(Boolean).length, [value]);

   const apply = (run: Action["run"]) => {
      const el = ta.current;
      if (!el) return;
      const [next, selStart, selEnd] = run(el);
      onChange(next);
      requestAnimationFrame(() => {
         el.focus();
         el.setSelectionRange(selStart, selEnd);
      });
   };

   const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "b") {
         e.preventDefault();
         apply(ACTIONS[2].run);
      } else if (mod && e.key.toLowerCase() === "i") {
         e.preventDefault();
         apply(ACTIONS[3].run);
      } else if (mod && e.key.toLowerCase() === "k") {
         e.preventDefault();
         apply(ACTIONS[4].run);
      } else if (e.key === "Tab" && !e.shiftKey) {
         e.preventDefault();
         apply(wrap("  ", "", ""));
      }
   };

   const insertImage = async (file?: File) => {
      if (!file) return;
      try {
         const { url, width, height } = await upload(file).unwrap();
         const size = width && height ? `#${width}x${height}` : "";
         apply(block(`![${file.name.replace(/\.[^.]+$/, "")}](${url}${size} "Caption")\n`));
         toast.success("Image inserted");
      } catch (e) {
         toast.error(apiErrorMessage(e));
      }
   };

   return (
      <div className="mt-8 overflow-hidden rounded-xl border border-hairline bg-surface">
         <div className="flex flex-wrap items-center gap-1 border-b border-hairline px-2 py-1.5">
            {ACTIONS.map((a) => (
               <button
                  key={a.label}
                  type="button"
                  title={a.title}
                  aria-label={a.title}
                  onClick={() => apply(a.run)}
                  disabled={view === "preview"}
                  className="h-7 rounded-md px-2 font-mono text-[12px] text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-40">
                  {a.label}
               </button>
            ))}
            <button
               type="button"
               title="Upload and insert image"
               onClick={() => fileInput.current?.click()}
               disabled={uploading || view === "preview"}
               className="h-7 rounded-md px-2 font-mono text-[12px] text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-40">
               {uploading ? "Uploading…" : "Image"}
            </button>
            <input
               ref={fileInput}
               type="file"
               accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
               className="hidden"
               onChange={(e) => {
                  insertImage(e.target.files?.[0]);
                  e.target.value = "";
               }}
            />

            <div
               role="group"
               aria-label="Editor view"
               className="ml-auto flex rounded-md border border-hairline p-0.5">
               {(["write", "split", "preview"] as const).map((v) => (
                  <button
                     key={v}
                     type="button"
                     aria-pressed={view === v}
                     onClick={() => setView(v)}
                     className={cn(
                        "h-6 rounded px-2 text-[12px] capitalize transition-colors",
                        v === "split" && "hidden lg:block",
                        view === v ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg"
                     )}>
                     {v}
                  </button>
               ))}
            </div>
         </div>

         <div
            className={cn(
               "grid min-h-[560px] grid-cols-1",
               view === "split" && "lg:grid-cols-2 lg:divide-x lg:divide-hairline"
            )}>
            <textarea
               ref={ta}
               value={value}
               onChange={(e) => onChange(e.target.value)}
               onKeyDown={onKeyDown}
               spellCheck
               aria-label="Article content (Markdown)"
               placeholder={"## Start with a heading\n\nWrite in Markdown. Code blocks, callouts (> [!NOTE]) and images are supported."}
               className={cn(
                  "h-[70vh] min-h-[560px] w-full resize-none bg-transparent p-5 font-mono text-[13.5px] leading-[1.75] text-fg outline-none placeholder:text-fg-subtle",
                  view === "preview" && "hidden",
                  view === "split" && "max-lg:block"
               )}
            />
            <div
               className={cn(
                  "h-[70vh] min-h-[560px] overflow-y-auto bg-canvas p-6 sm:p-8",
                  view === "write" && "hidden",
                  view === "split" && "hidden lg:block"
               )}>
               {deferred.trim() ? (
                  <div
                     className="prose-article max-w-none"
                     dangerouslySetInnerHTML={{ __html: preview.html }}
                  />
               ) : (
                  <p className="meta">Preview appears here as you type.</p>
               )}
            </div>
         </div>

         <div className="flex items-center justify-between border-t border-hairline px-4 py-2">
            <span className="meta">Markdown · GFM tables · ```lang title=&quot;file&quot;</span>
            <span className="meta tnum">
               {words.toLocaleString()} words · {readingTime} min · {preview.headings.length} headings
            </span>
         </div>
      </div>
   );
}

/* ── Sidebar pieces ─────────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
   return (
      <section>
         <h2 className="kicker mb-3">{title}</h2>
         {children}
      </section>
   );
}

function FieldError({ children }: { children: React.ReactNode }) {
   return (
      <p
         role="alert"
         className="mt-1.5 text-[13px] text-destructive">
         {children}
      </p>
   );
}

function TagInput({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
   const [draft, setDraft] = useState("");
   const add = (raw: string) => {
      const tags = raw
         .split(",")
         .map((t) => t.trim().toLowerCase().replace(/\s+/g, "-"))
         .filter(Boolean);
      if (tags.length) onChange([...new Set([...value, ...tags])]);
      setDraft("");
   };

   return (
      <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface p-1.5 focus-within:border-signal">
         {value.map((t) => (
            <span
               key={t}
               className="inline-flex h-6 items-center gap-1 rounded-md bg-surface-2 pl-2 pr-1 font-mono text-[11.5px] text-fg">
               {t}
               <button
                  type="button"
                  aria-label={`Remove ${t}`}
                  onClick={() => onChange(value.filter((x) => x !== t))}
                  className="h-4 w-4 rounded text-fg-subtle hover:text-fg">
                  ×
               </button>
            </span>
         ))}
         <input
            value={draft}
            onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => {
               if (e.key === "Enter") {
                  e.preventDefault();
                  add(draft);
               } else if (e.key === "Backspace" && !draft && value.length) {
                  onChange(value.slice(0, -1));
               }
            }}
            onBlur={() => draft && add(draft)}
            placeholder={value.length ? "" : "react, performance"}
            aria-label="Add tag"
            className="h-6 min-w-[6rem] flex-1 bg-transparent px-1 text-[13px] text-fg outline-none placeholder:text-fg-subtle"
         />
      </div>
   );
}

function CoverPicker({
   value,
   title,
   onChange,
}: {
   value: BlogCover;
   title: string;
   onChange: (c: BlogCover) => void;
}) {
   const [tab, setTab] = useState<"vector" | "upload" | "url">(value.kind === "image" ? "url" : "vector");
   const [url, setUrl] = useState(value.kind === "image" ? value.url ?? "" : "");
   const fileInput = useRef<HTMLInputElement>(null);
   const [upload, { isLoading }] = useUploadBlogImageMutation();

   const useUrl = () => {
      try {
         const u = new URL(url.trim());
         if (u.protocol !== "https:") throw new Error();
         onChange({ kind: "image", url: u.toString(), alt: value.alt });
      } catch {
         toast.error("Enter a full https:// image URL.");
      }
   };

   const onFile = async (file?: File) => {
      if (!file) return;
      try {
         const res = await upload(file).unwrap();
         setUrl(res.url);
         onChange({ kind: "image", url: res.url, alt: value.alt });
         toast.success("Cover uploaded");
      } catch (e) {
         toast.error(apiErrorMessage(e));
      }
   };

   return (
      <div>
         <BlogCoverView
            cover={value}
            title={title || "Untitled"}
            sizes="320px"
         />

         <div
            role="group"
            aria-label="Cover source"
            className="mt-3 grid grid-cols-3 rounded-lg border border-hairline p-0.5">
            {(["vector", "upload", "url"] as const).map((t) => (
               <button
                  key={t}
                  type="button"
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                     "h-7 rounded-md text-[12.5px] font-medium capitalize transition-colors",
                     tab === t ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg"
                  )}>
                  {t === "url" ? "URL" : t}
               </button>
            ))}
         </div>

         {tab === "vector" && (
            <div className="mt-3 grid grid-cols-3 gap-2">
               {VECTOR_COVERS.map((id) => {
                  const active = value.kind === "vector" && value.vector === id;
                  return (
                     <button
                        key={id}
                        type="button"
                        title={COVER_LABELS[id]}
                        aria-label={`Use ${COVER_LABELS[id]} illustration`}
                        aria-pressed={active}
                        onClick={() => onChange({ kind: "vector", vector: id, alt: value.alt })}
                        className={cn(
                           "aspect-[16/10] overflow-hidden rounded-md border transition-colors",
                           active ? "border-signal ring-2 ring-signal-soft" : "border-hairline hover:border-hairline-strong"
                        )}>
                        <VectorCover id={id} />
                     </button>
                  );
               })}
            </div>
         )}

         {tab === "upload" && (
            <div className="mt-3">
               <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => fileInput.current?.click()}
                  className="flex h-20 w-full flex-col items-center justify-center rounded-lg border border-dashed border-hairline-strong text-[13px] text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg disabled:opacity-60">
                  {isLoading ? "Uploading…" : "Choose an image"}
                  <span className="meta mt-1">PNG, JPEG, WebP, AVIF · max 5 MB</span>
               </button>
               <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                  className="hidden"
                  onChange={(e) => {
                     onFile(e.target.files?.[0]);
                     e.target.value = "";
                  }}
               />
            </div>
         )}

         {tab === "url" && (
            <div className="mt-3 flex gap-2">
               <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/…"
                  aria-label="Cover image URL"
                  className="field h-9 min-w-0 flex-1 py-0 text-sm"
               />
               <button
                  type="button"
                  onClick={useUrl}
                  className="btn-secondary h-9 px-3 text-[13px]">
                  Use
               </button>
            </div>
         )}

         <label className="mt-3 block">
            <span className="mb-1.5 block text-[13px] font-medium text-fg">Alt text</span>
            <input
               value={value.alt ?? ""}
               onChange={(e) => onChange({ ...value, alt: e.target.value })}
               placeholder="Describe the image for screen readers"
               className="field h-9 py-0 text-sm"
            />
         </label>
         {tab !== "vector" && (
            <p className="meta mt-2">Unsplash and Pexels images are optimised automatically.</p>
         )}
      </div>
   );
}
