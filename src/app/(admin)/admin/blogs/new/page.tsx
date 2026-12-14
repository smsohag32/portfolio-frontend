import type { Metadata } from "next";
import { NewPostEditor } from "@/components/admin/EditorLoader";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
   return <NewPostEditor />;
}
