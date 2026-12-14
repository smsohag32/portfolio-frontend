import type { ReactNode } from "react";
import { FullViewProvider } from "@/views/Playground/FullViewContext";

export default function PlaygroundLayout({ children }: { children: ReactNode }) {
   return <FullViewProvider>{children}</FullViewProvider>;
}
