import type { Metadata } from "next";
import BlogTable from "@/components/admin/BlogTable";

export const metadata: Metadata = { title: "Blog posts" };

export default function AdminBlogsPage() {
   return <BlogTable />;
}
