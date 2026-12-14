import type { Metadata } from "next";
import ToolWorkspace from "@/views/Playground/ToolWorkspace";
import JwtInspectorLab from "@/views/Playground/JwtInspectorLab";
import { ogUrl } from "@/lib/seo";

const description =
   "Inspect and decode JSON Web Tokens (JWT) 100% locally — view color-coded segments, header, payload, expiration status, and human-readable claims.";
const og = ogUrl("JWT Inspector", "Labs");

export const metadata: Metadata = {
   title: "JWT Inspector",
   description,
   alternates: { canonical: "/playground/jwt" },
   openGraph: {
      title: "JWT Inspector · Sohag Sheik",
      description,
      url: "/playground/jwt",
      images: [{ url: og, width: 1200, height: 630, alt: "JWT Inspector — Sohag Sheik" }],
   },
};

export default function JwtInspectorPage() {
   return (
      <ToolWorkspace
         icon="jwt"
         title="JWT"
         highlight="Inspector"
         badge="100% Local"
         description="Decode JWT headers, payloads, expiration status, and human-readable claims privately in your browser.">
         <JwtInspectorLab />
      </ToolWorkspace>
   );
}
