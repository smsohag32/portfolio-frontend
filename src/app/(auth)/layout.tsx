import { ReduxProvider } from "@/redux-store/ReduxProvider";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Sign in",
   robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return <ReduxProvider>{children}</ReduxProvider>;
}
