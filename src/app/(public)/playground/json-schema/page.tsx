import type { Metadata } from "next";
import ToolWorkspace from "@/views/Playground/ToolWorkspace";
import JsonSchemaLab from "@/views/Playground/JsonSchemaLab";
import { ogUrl } from "@/lib/seo";

const description =
   "Convert JSON payloads into clean TypeScript interfaces, Zod runtime schemas, or formatted/minified JSON 100% locally in your browser.";
const og = ogUrl("JSON → TS & Zod", "Labs");

export const metadata: Metadata = {
   title: "JSON → TS & Zod",
   description,
   alternates: { canonical: "/playground/json-schema" },
   openGraph: {
      title: "JSON → TS & Zod · Sohag Sheik",
      description,
      url: "/playground/json-schema",
      images: [{ url: og, width: 1200, height: 630, alt: "JSON → TS & Zod — Sohag Sheik" }],
   },
};

export default function JsonSchemaPage() {
   return (
      <ToolWorkspace
         icon="json"
         title="JSON →"
         highlight="TS & Zod"
         badge="Contracts"
         description="Format, minify, and generate TypeScript interfaces or Zod schemas from any JSON payload locally.">
         <JsonSchemaLab />
      </ToolWorkspace>
   );
}
