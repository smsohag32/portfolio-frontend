import type { Metadata } from "next";
import ContactMe from "@/views/ContactMe/ContactMe";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl } from "@/lib/seo";

const description =
   "Get in touch with Sohag Sheik for full-stack or frontend engineering roles, enterprise fintech consulting, UI/UX architecture, or technical collaborations.";
const og = ogUrl("Let's Build Something Together", "Contact");

export const metadata: Metadata = {
   title: "Contact",
   description,
   alternates: { canonical: "/contact-me" },
   openGraph: {
      title: "Contact · Sohag Sheik",
      description,
      url: "/contact-me",
      images: [{ url: og, width: 1200, height: 630, alt: "Contact Sohag Sheik" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "Contact · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "ContactPage",
         url: `${SITE_URL}/contact-me`,
         name: "Contact Sohag Sheik",
         description,
         mainEntity: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "Contact", path: "/contact-me" },
      ]),
   ],
};

export default function ContactPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <ContactMe isPage />
      </>
   );
}
