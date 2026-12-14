import type { Metadata } from "next";
import AddProjectPage from "@/views/dashboard/projects/AddProjectPage";

export const metadata: Metadata = {
   title: "New Project",
};

export default function AdminNewProjectPage() {
   return (
      <div className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-6 lg:py-10">
         <AddProjectPage />
      </div>
   );
}
