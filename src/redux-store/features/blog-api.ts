import { apiSlice } from "../slice/apiSlice";
import type { BlogPost, BlogStatus } from "@/lib/blog/types";

export type BlogInput = Pick<
   BlogPost,
   "title" | "slug" | "excerpt" | "category" | "tags" | "cover" | "status" | "featured"
> & { content: string };

const blogApi = apiSlice.injectEndpoints({
   endpoints: (build) => ({
      getAdminBlogs: build.query<BlogPost[], void>({
         query: () => "/blogs/admin/all",
         transformResponse: (res: { posts: BlogPost[] }) => res.posts,
         providesTags: (result) => [
            { type: "blog" as const, id: "LIST" },
            ...(result ?? []).map((p) => ({ type: "blog" as const, id: p._id })),
         ],
      }),

      getAdminBlog: build.query<BlogPost, string>({
         query: (id) => `/blogs/admin/${id}`,
         transformResponse: (res: { post: BlogPost }) => res.post,
         providesTags: (_r, _e, id) => [{ type: "blog", id }],
      }),

      createBlog: build.mutation<BlogPost, BlogInput>({
         query: (body) => ({ url: "/blogs", method: "POST", body }),
         transformResponse: (res: { post: BlogPost }) => res.post,
         invalidatesTags: [{ type: "blog", id: "LIST" }],
      }),

      updateBlog: build.mutation<BlogPost, { id: string; body: Partial<BlogInput> }>({
         query: ({ id, body }) => ({ url: `/blogs/${id}`, method: "PUT", body }),
         transformResponse: (res: { post: BlogPost }) => res.post,
         invalidatesTags: (_r, _e, { id }) => [
            { type: "blog", id },
            { type: "blog", id: "LIST" },
         ],
      }),

      setBlogStatus: build.mutation<BlogPost, { id: string; status: BlogStatus }>({
         query: ({ id, status }) => ({ url: `/blogs/${id}/status`, method: "PATCH", body: { status } }),
         transformResponse: (res: { post: BlogPost }) => res.post,
         invalidatesTags: (_r, _e, { id }) => [
            { type: "blog", id },
            { type: "blog", id: "LIST" },
         ],
      }),

      deleteBlog: build.mutation<void, string>({
         query: (id) => ({ url: `/blogs/${id}`, method: "DELETE" }),
         invalidatesTags: (_r, _e, id) => [
            { type: "blog", id },
            { type: "blog", id: "LIST" },
         ],
      }),

      uploadBlogImage: build.mutation<{ url: string; width?: number; height?: number }, File>({
         query: (file) => {
            const body = new FormData();
            body.append("image", file);
            return { url: "/blogs/upload", method: "POST", body };
         },
      }),
   }),
});

export const {
   useGetAdminBlogsQuery,
   useGetAdminBlogQuery,
   useCreateBlogMutation,
   useUpdateBlogMutation,
   useSetBlogStatusMutation,
   useDeleteBlogMutation,
   useUploadBlogImageMutation,
} = blogApi;

/** Human-readable message from an RTK Query error. */
export function apiErrorMessage(error: unknown): string {
   const e = error as { status?: number | string; data?: { message?: string } } | undefined;
   if (e?.status === 401 || e?.status === 403) return "Your session has expired. Sign in again to continue.";
   if (e?.status === "FETCH_ERROR") return "Can't reach the API. Check your connection or the server URL.";
   if (e?.status === 404) return "Not found. Has the blog API been deployed to this server?";
   return e?.data?.message || "Something went wrong.";
}

export const isAuthError = (error: unknown) => {
   const s = (error as { status?: number })?.status;
   return s === 401 || s === 403;
};
