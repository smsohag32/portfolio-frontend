import type { Metadata } from "next";
import Playground from "@/views/Playground/Playground";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";

const description =
   "Interactive browser-based JavaScript & React code playground with live preview and console by Sohag Sheik.";
const og = ogUrl("Interactive JavaScript Playground", "Playground");

export const metadata: Metadata = {
   title: "Playground",
   description,
   alternates: { canonical: "/playground" },
   openGraph: {
      title: "Playground · Sohag Sheik",
      description,
      url: "/playground",
      images: [{ url: og, width: 1200, height: 630, alt: "JavaScript Playground — Sohag Sheik" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "Playground · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "WebApplication",
         name: "Sohag Sheik JavaScript Playground",
         url: `${SITE_URL}/playground`,
         description,
         applicationCategory: "DeveloperApplication",
         operatingSystem: "Any",
         author: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "Playground", path: "/playground" },
      ]),
   ],
};

export default function PlaygroundPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <Playground />
      </>
   );
}
