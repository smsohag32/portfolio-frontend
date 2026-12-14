"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { apiErrorMessage, isAuthError, useGetAdminBlogQuery } from "@/redux-store/features/blog-api";
import EmptyState from "@/components/illustrations/EmptyState";

function EditorSkeleton() {
   return (
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 pt-[5.5rem] xl:grid-cols-[minmax(0,1fr)_320px]">
         <div>
            <div className="h-11 w-2/3 animate-pulse rounded-lg bg-surface-2" />
            <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-surface-2" />
            <div className="mt-8 h-[600px] animate-pulse rounded-xl border border-hairline bg-surface" />
         </div>
         <div className="hidden h-[600px] animate-pulse rounded-xl bg-surface-2 xl:block" />
      </div>
   );
}

const PostEditor = dynamic(() => import("./PostEditor"), { ssr: false, loading: EditorSkeleton });

export function NewPostEditor() {
   return <PostEditor />;
}

export function EditPostEditor({ id }: { id: string }) {
   const { data, isLoading, error, refetch } = useGetAdminBlogQuery(id);

   if (isLoading) return <EditorSkeleton />;
   if (error || !data) {
      return (
         <div className="mx-auto max-w-xl px-5 pt-20">
            <EmptyState
               title={isAuthError(error) ? "Session expired" : "Couldn't open this post"}
               description={apiErrorMessage(error)}
               action={
                  isAuthError(error) ? (
                     <Link
                        href={`/authentication?next=/admin/blogs/${id}`}
                        className="btn-primary">
                        Sign in
                     </Link>
                  ) : (
                     <div className="flex gap-2">
                        <button
                           type="button"
                           onClick={() => refetch()}
                           className="btn-secondary">
                           Retry
                        </button>
                        <Link
                           href="/admin/blogs"
                           className="btn-ghost">
                           All posts
                        </Link>
                     </div>
                  )
               }
            />
         </div>
      );
   }
   // key: remount with fresh state if a different post loads
   return (
      <PostEditor
         key={data._id}
         post={data}
      />
   );
}
