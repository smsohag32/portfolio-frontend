import type { Metadata } from "next";
import ToolWorkspace from "@/views/Playground/ToolWorkspace";
import ApiClientLab from "@/views/Playground/ApiClientLab";
import { ogUrl } from "@/lib/seo";

const description =
   "Postman-style REST API client and cURL runner by Sohag Sheik — send HTTP requests, import or export cURL commands, and inspect syntax-highlighted JSON responses.";
const og = ogUrl("API Client & cURL", "Labs");

export const metadata: Metadata = {
   title: "API Client & cURL",
   description,
   alternates: { canonical: "/playground/api-client" },
   openGraph: {
      title: "API Client & cURL · Sohag Sheik",
      description,
      url: "/playground/api-client",
      images: [{ url: og, width: 1200, height: 630, alt: "API Client & cURL — Sohag Sheik" }],
   },
};

export default function ApiClientPage() {
   return (
      <ToolWorkspace
         icon="api"
         title="API Client"
         highlight="& cURL"
         badge="HTTP / REST"
         description="Send GET/POST/PUT/DELETE requests, paste cURL commands, and inspect syntax-highlighted JSON responses.">
         <ApiClientLab />
      </ToolWorkspace>
   );
}
