import type { Metadata } from "next";
import ToolWorkspace from "@/views/Playground/ToolWorkspace";
import CodecLab from "@/views/Playground/CodecLab";
import { ogUrl } from "@/lib/seo";

const description =
   "UTF-8 safe Base64, Base64URL (JWT-safe), and URL component encoder and decoder with one-click swap.";
const og = ogUrl("Base64 & URL Codec", "Labs");

export const metadata: Metadata = {
   title: "Base64 & URL Codec",
   description,
   alternates: { canonical: "/playground/codec" },
   openGraph: {
      title: "Base64 & URL Codec · Sohag Sheik",
      description,
      url: "/playground/codec",
      images: [{ url: og, width: 1200, height: 630, alt: "Base64 & URL Codec — Sohag Sheik" }],
   },
};

export default function CodecLabPage() {
   return (
      <ToolWorkspace
         icon="codec"
         title="Base64 &"
         highlight="URL Codec"
         badge="Encoder / Decoder"
         description="UTF-8 safe Base64, Base64URL (JWT-safe), and URL component encoder/decoder with instant swap.">
         <CodecLab />
      </ToolWorkspace>
   );
}
