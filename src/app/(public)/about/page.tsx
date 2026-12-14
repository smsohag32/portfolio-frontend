import type { Metadata } from "next";
import About from "@/views/About/About";
import { SITE_URL } from "@/lib/site";
import { breadcrumbSchema, ogUrl, personSchema } from "@/lib/seo";

const title = "About";
const description =
   "Learn about Sohag Sheik — Full Stack Software Engineer with 3+ years of experience crafting enterprise fintech platforms, UI/UX interfaces, and scalable frontend architectures.";
const og = ogUrl("About Sohag Sheik", "Full Stack Engineer");

export const metadata: Metadata = {
   title,
   description,
   alternates: { canonical: "/about" },
   openGraph: {
      title: "About · Sohag Sheik",
      description,
      url: "/about",
      type: "profile",
      images: [{ url: og, width: 1200, height: 630, alt: "About Sohag Sheik" }],
   },
   twitter: {
      card: "summary_large_image",
      title: "About · Sohag Sheik",
      description,
      images: [og],
   },
};

const jsonLd = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "ProfilePage",
         url: `${SITE_URL}/about`,
         name: "About Sohag Sheik",
         description,
         mainEntity: personSchema,
      },
      {
         "@type": "FAQPage",
         mainEntity: [
            {
               "@type": "Question",
               name: "Who is Sohag Sheik?",
               acceptedAnswer: {
                  "@type": "Answer",
                  text: "Sohag Sheik is a Full Stack Software Engineer based in Dhaka, Bangladesh, with 3+ years of experience building enterprise fintech applications, scalable frontend architectures, UI/UX design systems, and open-source tools like PaperFlow AI.",
               },
            },
            {
               "@type": "Question",
               name: "What technologies does Sohag Sheik specialize in?",
               acceptedAnswer: {
                  "@type": "Answer",
                  text: "Sohag Sheik specializes in React, Next.js, TypeScript, JavaScript, Tailwind CSS, Redux Toolkit, TanStack Query, Node.js, Express, NestJS, PostgreSQL, MongoDB, WebSockets, and frontend system design.",
               },
            },
            {
               "@type": "Question",
               name: "How can I contact or hire Sohag Sheik?",
               acceptedAnswer: {
                  "@type": "Answer",
                  text: "You can reach Sohag Sheik via sohagsheik32@gmail.com, through the contact page at https://sohagsheik.com/contact-me, or on LinkedIn at https://www.linkedin.com/in/sohagsheik/.",
               },
            },
         ],
      },
      breadcrumbSchema([
         { name: "Home", path: "/" },
         { name: "About", path: "/about" },
      ]),
   ],
};

export default function AboutPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
         />
         <About />
      </>
   );
}
