import type { Metadata } from "next";
import Blogs from "@/views/Blogs/Blogs";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";

export const revalidate = 60;

const description =
   "Technical articles and engineering notes by Sohag Sheik on frontend system design, React & Next.js performance, UI/UX architecture, local-first AI apps, and full-stack TypeScript.";
const og = ogUrl("Notes on Building for the Web", "Blog");

export const metadata: Metadata = {
   title: "Blog",
   description,
   alternates: { canonical: "/blogs" },
   openGraph: {
      title: "Blog · Sohag Sheik",
      description,
      url: "/blogs",
      images: [{ url: og, width: 1200, height: 630, alt: "Sohag Sheik Engineering Blog" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "Blog · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "Blog",
         url: `${SITE_URL}/blogs`,
         name: "Sohag Sheik Engineering Blog",
         description,
         author: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "Blog", path: "/blogs" },
      ]),
   ],
};

export default function BlogsPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <Blogs />
      </>
   );
}
