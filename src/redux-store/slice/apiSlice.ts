import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/lib/site";
import { getCookie } from "@/utils/cookie";

export const apiSlice = createApi({
   reducerPath: "api",
   baseQuery: fetchBaseQuery({
      baseUrl: API_URL,
      prepareHeaders: (headers) => {
         const token = getCookie("token");
         if (token) headers.set("Authorization", `Bearer ${token}`);
         return headers;
      },
   }),
   tagTypes: ["project", "users", "blog"],
   endpoints: () => ({}),
});
