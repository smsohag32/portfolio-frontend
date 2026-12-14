import type { Metadata } from "next";
import { EditPostEditor } from "@/components/admin/EditorLoader";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
   const { id } = await params;
   return <EditPostEditor id={id} />;
}
