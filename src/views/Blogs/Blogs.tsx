import SectionHeading from "@/components/ui/section-heading";
import EmptyState from "@/components/illustrations/EmptyState";
import { getPosts } from "@/lib/api";
import BlogExplorer from "./BlogExplorer";

export default async function Blogs() {
   const posts = await getPosts();

   return (
      <section className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge="Writing"
               title="Notes on"
               highlight="building for the web"
               description="Long-form write-ups on front-end architecture, performance, state and real-time systems, drawn from production fintech work."
            />
            {posts.length === 0 ? (
               <EmptyState
                  title="No articles published yet"
                  description="New writing is on the way. Check back soon."
               />
            ) : (
               <BlogExplorer posts={posts} />
            )}
         </div>
      </section>
   );
}
