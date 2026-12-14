import type { Metadata } from "next";
import Portfolio from "@/views/Portfolio/Portfolio";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";

export const revalidate = 300;

const description =
   "Featured software engineering projects and case studies by Sohag Sheik — local-first AI suites, enterprise fintech platforms, full-stack web apps, and developer tools.";
const og = ogUrl("Featured Projects & Case Studies", "Portfolio");

export const metadata: Metadata = {
   title: "Portfolio",
   description,
   alternates: { canonical: "/portfolio" },
   openGraph: {
      title: "Portfolio · Sohag Sheik",
      description,
      url: "/portfolio",
      images: [{ url: og, width: 1200, height: 630, alt: "Sohag Sheik Portfolio" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "Portfolio · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "CollectionPage",
         url: `${SITE_URL}/portfolio`,
         name: "Portfolio · Sohag Sheik",
         description,
         author: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "Portfolio", path: "/portfolio" },
      ]),
   ],
};

export default function PortfolioPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <Portfolio />
      </>
   );
}
