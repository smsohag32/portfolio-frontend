import type { Metadata } from "next";
import { ReduxProvider } from "@/redux-store/ReduxProvider";
import { Toaster } from "@/components/ui/sonner";
import AdminBar from "@/components/admin/AdminBar";

export const metadata: Metadata = {
   title: { default: "Admin", template: "%s · Admin" },
   robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return (
      <ReduxProvider>
         <div className="min-h-screen bg-canvas">
            <AdminBar />
            {children}
         </div>
         <Toaster position="bottom-right" />
      </ReduxProvider>
   );
}
