import { apiSlice } from "../slice/apiSlice";

const projectApi = apiSlice.injectEndpoints({
   endpoints: (builder) => ({
      // GET all projects
      getProjects: builder.query({
         query: () => ({
            url: `/project`,
            method: "GET",
         }),
         providesTags: ["project"],
      }),

      // GET project by ID
      getProjectById: builder.query({
         query: (id) => ({
            url: `/project/${id}`,
            method: "GET",
         }),
         providesTags: ["project"],
      }),

      // CREATE project (multipart/form-data)
      createProject: builder.mutation({
         query: (formData) => ({
            url: `/project/`,
            method: "POST",
            body: formData,
         }),
         invalidatesTags: ["project"],
      }),

      // UPDATE project by ID (multipart/form-data)
      updateProject: builder.mutation({
         query: ({ id, formData }) => ({
            url: `/project/${id}`,
            method: "PUT",
            body: formData,
         }),
         invalidatesTags: ["project"],
      }),

      // DELETE project by ID
      deleteProject: builder.mutation({
         query: (id) => ({
            url: `/project/${id}`,
            method: "DELETE",
         }),
         invalidatesTags: ["project"],
      }),
      deleteProjectImage: builder.mutation({
         query: ({ projectId, imageUrl }) => ({
            url: `/project/${projectId}/image?imageUrl=${encodeURIComponent(imageUrl)}`,
            method: "DELETE",
         }),
         invalidatesTags: ["project"],
      }),

      // REORDER projects
      reorderProjects: builder.mutation({
         query: (body: { projectIds: string[] }) => ({
            url: `/project/reorder`,
            method: "PUT",
            body,
         }),
         invalidatesTags: ["project"],
      }),

      // PIN / UNPIN featured project
      toggleProjectPin: builder.mutation({
         query: ({ id, featured }: { id: string; featured?: boolean }) => ({
            url: `/project/${id}/pin`,
            method: "PATCH",
            body: typeof featured === "boolean" ? { featured } : {},
         }),
         invalidatesTags: ["project"],
      }),
   }),
});

export const {
   useGetProjectsQuery,
   useDeleteProjectImageMutation,
   useGetProjectByIdQuery,
   useCreateProjectMutation,
   useUpdateProjectMutation,
   useDeleteProjectMutation,
   useReorderProjectsMutation,
   useToggleProjectPinMutation,
} = projectApi;
