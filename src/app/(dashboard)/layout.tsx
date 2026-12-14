import DashboardLayout from "@/components/layout/DashboardLayout";
import { ReduxProvider } from "@/redux-store/ReduxProvider";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Dashboard",
   robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   // The legacy dashboard is designed for light mode only.
   return (
      <ReduxProvider>
         <div className="light bg-background text-foreground">
            <DashboardLayout>
               <div className="min-h-[65vh]">{children}</div>
            </DashboardLayout>
         </div>
      </ReduxProvider>
   );
}
