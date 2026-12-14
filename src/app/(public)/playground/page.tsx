import type { Metadata } from "next";
import Playground from "@/views/Playground/Playground";

export const metadata: Metadata = {
   title: "Playground",
   description: "A live JavaScript editor with an in-browser console.",
   alternates: { canonical: "/playground" },
};

export default function PlaygroundPage() {
   return <Playground />;
}
