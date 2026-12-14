import type { Metadata } from "next";
import ToolWorkspace from "@/views/Playground/ToolWorkspace";
import RegexLab from "@/views/Playground/RegexLab";
import { ogUrl } from "@/lib/seo";

const description =
   "Interactive Regular Expression tester — toggle flags, inspect live match highlights and capture groups, and preview substitutions in real time.";
const og = ogUrl("Regex Lab", "Labs");

export const metadata: Metadata = {
   title: "Regex Lab",
   description,
   alternates: { canonical: "/playground/regex" },
   openGraph: {
      title: "Regex Lab · Sohag Sheik",
      description,
      url: "/playground/regex",
      images: [{ url: og, width: 1200, height: 630, alt: "Regex Lab — Sohag Sheik" }],
   },
};

export default function RegexLabPage() {
   return (
      <ToolWorkspace
         icon="regex"
         title="Regex"
         highlight="Lab"
         badge="Pattern Matcher"
         description="Test regular expressions with interactive flags, live match highlighting, capture group inspection, and replace preview.">
         <RegexLab />
      </ToolWorkspace>
   );
}
