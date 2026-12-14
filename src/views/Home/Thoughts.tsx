import Link from "next/link";
import SectionHeading from "@/components/ui/section-heading";
import BlogCover from "@/components/blog/BlogCover";
import PostMeta from "@/components/blog/PostMeta";
import { formatDate, postDate, type BlogPost } from "@/lib/blog/types";

export default function Thoughts({ posts, index }: { posts: BlogPost[]; index?: string }) {
   const lead = posts.find((p) => p.featured) ?? posts[0];
   if (!lead) return null;
   const others = posts.filter((p) => p._id !== lead._id).slice(0, 3);

   return (
      <section className="border-t border-hairline py-24 lg:py-32">
         <div className="main-container">
            <SectionHeading
               index={index}
               badge="Writing"
               title="Latest"
               highlight="Thoughts"
               description="Engineering notes from building dashboards for banks: architecture, performance and real-time data."
               action={
                  <Link
                     href="/blogs"
                     className="link text-sm font-medium">
                     All articles
                  </Link>
               }
            />

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
               <article
                  data-reveal
                  className="group relative lg:col-span-7">
                  <BlogCover
                     cover={lead.cover}
                     title={lead.title}
                     interactive
                     sizes="(min-width: 1024px) 640px, 100vw"
                  />
                  <PostMeta
                     post={lead}
                     className="mt-6"
                  />
                  <h3 className="mt-2.5 text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-fg sm:text-[1.75rem]">
                     <Link
                        href={`/blogs/${lead.slug}`}
                        className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-signal">
                        {lead.title}
                     </Link>
                  </h3>
                  <p className="mt-3 line-clamp-2 max-w-xl text-[15.5px] leading-[1.65] text-fg-muted">
                     {lead.excerpt}
                  </p>
               </article>

               {others.length > 0 && (
                  <ol className="border-t border-hairline lg:col-span-5 lg:border-t-0">
                     {others.map((post, i) => (
                        <li
                           key={post._id}
                           data-reveal
                           style={{ "--i": i + 1 } as React.CSSProperties}
                           className="group relative border-b border-hairline py-6 first:lg:pt-0">
                           <p className="meta flex gap-2">
                              <time dateTime={postDate(post)}>{formatDate(postDate(post))}</time>
                              <span aria-hidden="true">·</span>
                              <span>{post.readingTime} min</span>
                           </p>
                           <h3 className="mt-2 text-[17px] font-semibold leading-snug tracking-[-0.02em] text-fg transition-colors duration-150 group-hover:text-signal">
                              <Link
                                 href={`/blogs/${post.slug}`}
                                 className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-signal">
                                 {post.title}
                              </Link>
                           </h3>
                           <p className="kicker mt-2 text-[11px]">{post.category}</p>
                        </li>
                     ))}
                  </ol>
               )}
            </div>
         </div>
      </section>
   );
}
