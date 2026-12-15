import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import avatar from "@/assets/photo/sohag-portrait.jpg";
import { getPost, getPosts } from "@/lib/api";
import { renderMarkdown } from "@/lib/blog/markdown";
import { formatDate, postDate, type BlogPost } from "@/lib/blog/types";
import { SITE_URL, site } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/seo";
import BlogCover from "@/components/blog/BlogCover";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TableOfContents from "@/components/blog/TableOfContents";
import CodeCopy from "@/components/blog/CodeCopy";
import ShareBar from "@/components/blog/ShareBar";
import { PostRow } from "@/views/Blogs/PostRow";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
   const posts = await getPosts();
   return posts.map((p) => ({ slug: p.slug }));
}

function ogImage(post: BlogPost) {
   if (post.cover?.kind === "image" && post.cover.url) return post.cover.url;
   const q = new URLSearchParams({ title: post.title, category: post.category });
   return `/api/og?${q.toString()}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { slug } = await params;
   const post = await getPost(slug);
   if (!post) return { title: "Article not found" };
   const url = `/blogs/${post.slug}`;
   return {
      title: post.title,
      description: post.excerpt,
      alternates: { canonical: url },
      keywords: post.tags,
      authors: [{ name: post.author || site.name }],
      openGraph: {
         type: "article",
         url,
         title: post.title,
         description: post.excerpt,
         publishedTime: post.publishedAt ?? undefined,
         modifiedTime: post.updatedAt,
         authors: [post.author || site.name],
         tags: post.tags,
         images: [{ url: ogImage(post), width: 1200, height: 630, alt: post.title }],
      },
      twitter: {
         card: "summary_large_image",
         title: post.title,
         description: post.excerpt,
         images: [ogImage(post)],
      },
   };
}

function related(post: BlogPost, all: BlogPost[]) {
   return all
      .filter((p) => p.slug !== post.slug)
      .map((p) => ({
         p,
         score:
            (p.category === post.category ? 2 : 0) +
            p.tags.filter((t) => post.tags.includes(t)).length,
      }))
      .sort((a, b) => b.score - a.score || +new Date(postDate(b.p)) - +new Date(postDate(a.p)))
      .slice(0, 2)
      .map((x) => x.p);
}

export default async function BlogPostPage({ params }: Props) {
   const { slug } = await params;
   const [post, all] = await Promise.all([getPost(slug), getPosts()]);
   if (!post) notFound();

   const { html, headings } = renderMarkdown(post.content ?? "");
   const iso = postDate(post);
   const url = `${SITE_URL}/blogs/${post.slug}`;

   // Chronological neighbours (list is newest first).
   const idx = all.findIndex((p) => p.slug === post.slug);
   const newer = idx > 0 ? all[idx - 1] : undefined;
   const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined;
   const more = related(post, all);

   const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
         {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: iso,
            dateModified: post.updatedAt,
            inLanguage: "en-US",
            articleSection: post.category,
            timeRequired: `PT${post.readingTime || 3}M`,
            author: { "@id": `${SITE_URL}/#person` },
            publisher: { "@id": `${SITE_URL}/#person` },
            image: ogImage(post).startsWith("http")
               ? ogImage(post)
               : `${SITE_URL}${ogImage(post)}`,
            mainEntityOfPage: {
               "@type": "WebPage",
               "@id": url,
            },
            keywords: post.tags.join(", "),
         },
         breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blogs" },
            { name: post.title, path: `/blogs/${post.slug}` },
         ]),
      ],
   };

   return (
      <>
         <ReadingProgress targetId="article-body" />
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
         />

         <article className="pb-24 pt-[calc(var(--header-h)+48px)] lg:pb-32">
            <div className="main-container">
               <Link
                  href="/blogs"
                  className="meta inline-flex items-center gap-2 transition-colors hover:text-fg">
                  ← Blog
               </Link>

               <header className="mt-8 max-w-3xl">
                  <p className="kicker">{post.category}</p>
                  <h1 className="mt-4 text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.035em] text-fg sm:text-[2.75rem] lg:text-[3.25rem]">
                     {post.title}
                  </h1>
                  <p className="mt-5 text-[17.5px] leading-[1.65] text-fg-muted">{post.excerpt}</p>

                  <div className="mt-8 flex flex-col gap-5 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
                     <div className="flex items-center gap-3">
                        <Image
                           src={avatar}
                           alt=""
                           width={36}
                           height={36}
                           className="h-9 w-9 rounded-full border border-hairline object-cover object-top"
                        />
                        <div>
                           <p className="text-[14px] font-medium leading-5 text-fg">
                              {post.author || site.name}
                           </p>
                           <p className="meta">
                              <time dateTime={iso}>{formatDate(iso)}</time> · {post.readingTime} min
                              read
                           </p>
                        </div>
                     </div>
                     <ShareBar
                        title={post.title}
                        url={url}
                     />
                  </div>
               </header>

               <div className="mt-10 lg:grid lg:grid-cols-[minmax(0,48rem)_1fr] lg:gap-16">
                  <div>
                     <BlogCover
                        cover={post.cover}
                        title={post.title}
                        aspect="aspect-[16/9]"
                        priority
                        sizes="(min-width: 1024px) 768px, 100vw"
                        className="mb-10"
                     />

                     <div
                        id="article-body"
                        className="prose-article max-w-3xl"
                        dangerouslySetInnerHTML={{ __html: html }}
                     />
                     <CodeCopy containerId="article-body" />

                     {post.tags.length > 0 && (
                        <ul className="mt-14 flex flex-wrap gap-x-4 gap-y-2 border-t border-hairline pt-6">
                           {post.tags.map((t) => (
                              <li
                                 key={t}
                                 className="font-mono text-[12.5px] text-fg-subtle">
                                 #{t}
                              </li>
                           ))}
                        </ul>
                     )}

                     <aside className="mt-10 flex items-start gap-4 rounded-xl border border-hairline bg-surface p-5">
                        <Image
                           src={avatar}
                           alt=""
                           width={44}
                           height={44}
                           className="h-11 w-11 rounded-full border border-hairline object-cover object-top"
                        />
                        <div>
                           <p className="text-[15px] font-medium text-fg">Written by {site.name}</p>
                           <p className="mt-1 text-[14.5px] leading-[1.6] text-fg-muted">
                              Full stack engineer building enterprise fintech dashboards in React,
                              Next.js and Node.js.{" "}
                              <Link
                                 href="/contact-me"
                                 className="link">
                                 Say hello
                              </Link>
                              .
                           </p>
                        </div>
                     </aside>

                     {(older || newer) && (
                        <nav
                           aria-label="More articles"
                           className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                           {older ? (
                              <Neighbour
                                 post={older}
                                 dir="Previous"
                              />
                           ) : (
                              <span />
                           )}
                           {newer && (
                              <Neighbour
                                 post={newer}
                                 dir="Next"
                              />
                           )}
                        </nav>
                     )}
                  </div>

                  <aside className="hidden lg:block">
                     <div className="sticky top-[calc(var(--header-h)+40px)]">
                        <TableOfContents headings={headings} />
                     </div>
                  </aside>
               </div>

               {more.length > 0 && (
                  <section className="mt-24 border-t border-hairline pt-12">
                     <h2 className="text-[1.375rem] font-semibold tracking-[-0.025em] text-fg">
                        Related reading
                     </h2>
                     <div className="mt-4">
                        {more.map((p) => (
                           <PostRow
                              key={p._id}
                              post={p}
                           />
                        ))}
                     </div>
                  </section>
               )}
            </div>
         </article>
      </>
   );
}

function Neighbour({ post, dir }: { post: BlogPost; dir: "Previous" | "Next" }) {
   return (
      <Link
         href={`/blogs/${post.slug}`}
         className={`panel panel-hover group block p-5 ${dir === "Next" ? "sm:text-right" : ""}`}>
         <span className="meta">
            {dir === "Previous" ? "← Previous" : "Next →"}
         </span>
         <span className="mt-2 block text-[15.5px] font-medium leading-snug tracking-[-0.015em] text-fg transition-colors group-hover:text-signal">
            {post.title}
         </span>
      </Link>
   );
}
