"use client";

import type { ReactNode } from "react";
import AdminBar from "@/components/admin/AdminBar";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({ children }: { children: ReactNode }) {
   return (
      <div className="min-h-screen bg-canvas text-fg">
         <AdminBar />
         <main className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-6 lg:py-10">
            {children}
         </main>
         <Toaster position="top-right" />
      </div>
   );
}
