import type { Metadata } from "next";
import ProjectManagement from "@/views/dashboard/projects/ProjectManagement";

export const metadata: Metadata = {
   title: "Projects",
};

export default function AdminProjectsPage() {
   return (
      <div className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-6 lg:py-10">
         <ProjectManagement />
      </div>
   );
}
