import type { Metadata } from "next";
import Blogs from "@/views/Blogs/Blogs";

export const revalidate = 60;

export const metadata: Metadata = {
   title: "Blog",
   description:
      "Engineering notes on front-end architecture, performance, state management and real-time systems.",
   alternates: { canonical: "/blogs" },
   openGraph: {
      title: "Blog · Sohag Sheik",
      images: [{ url: "/api/og?title=Notes%20on%20building%20for%20the%20web&category=Blog" }],
   },
};

export default function BlogsPage() {
   return <Blogs />;
}
