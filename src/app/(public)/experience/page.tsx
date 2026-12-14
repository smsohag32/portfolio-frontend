import type { Metadata } from "next";
import Experience from "@/views/Experience/Experience";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";

const description =
   "Professional software engineering experience of Sohag Sheik — building enterprise fintech platforms, scalable frontend architectures, UI/UX systems, and full-stack applications.";
const og = ogUrl("Professional Experience", "Career");

export const metadata: Metadata = {
   title: "Experience",
   description,
   alternates: { canonical: "/experience" },
   openGraph: {
      title: "Experience · Sohag Sheik",
      description,
      url: "/experience",
      images: [{ url: og, width: 1200, height: 630, alt: "Experience — Sohag Sheik" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "Experience · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "WebPage",
         url: `${SITE_URL}/experience`,
         name: "Experience · Sohag Sheik",
         description,
         about: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "Experience", path: "/experience" },
      ]),
   ],
};

export default function ExperiencePage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <Experience />
      </>
   );
}
