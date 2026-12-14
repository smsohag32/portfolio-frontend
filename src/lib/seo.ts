import { SITE_URL, site } from "./site";

export const personSchema = {
   "@type": "Person",
   "@id": `${SITE_URL}/#person`,
   name: site.fullName,
   alternateName: ["Sohag", "smsohag32", "Sohag Sheik Developer"],
   url: SITE_URL,
   image: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/sohag-sheik.jpg`,
      caption: "Sohag Sheik — Full Stack Software Engineer",
   },
   email: `mailto:${site.email}`,
   jobTitle: "Full Stack Software Engineer",
   description:
      "Sohag Sheik is a Full Stack Software Engineer based in Dhaka, Bangladesh, specializing in frontend architecture, UI/UX interface engineering, system design, and enterprise fintech web applications with React, Next.js, TypeScript, and Node.js.",
   worksFor: {
      "@type": "Organization",
      name: "Project 2morrow Software Ltd.",
   },
   hasOccupation: {
      "@type": "Occupation",
      name: "Full Stack Software Engineer",
      occupationLocation: {
         "@type": "City",
         name: "Dhaka",
      },
      skills:
         "React, Next.js, TypeScript, JavaScript, Node.js, System Design, Frontend Architecture, UI/UX Engineering, Enterprise Fintech Applications",
   },
   address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "BD",
   },
   knowsLanguage: ["English", "Bengali"],
   sameAs: [
      site.github,
      site.linkedin,
      "https://paperflow.sohagsheik.com/",
   ],
   knowsAbout: [
      "Full Stack Web Development",
      "Frontend Architecture",
      "UI/UX Engineering",
      "System Design",
      "Fintech Web Applications",
      "Enterprise Software",
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "PostgreSQL",
      "MongoDB",
      "Tailwind CSS",
   ],
};

export const websiteSchema = {
   "@type": "WebSite",
   "@id": `${SITE_URL}/#website`,
   url: SITE_URL,
   name: `${site.name} — Full Stack Software Engineer`,
   description:
      "Portfolio, case studies, and engineering notes by Sohag Sheik — Full Stack Software Engineer specializing in frontend architecture, system design, and enterprise fintech applications.",
   publisher: { "@id": `${SITE_URL}/#person` },
   inLanguage: "en-US",
};

export function breadcrumbSchema(items: { name: string; path: string }[]) {
   return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, idx) => ({
         "@type": "ListItem",
         position: idx + 1,
         name: item.name,
         item: `${SITE_URL}${item.path}`,
      })),
   };
}

export function ogUrl(title: string, category?: string) {
   const q = new URLSearchParams({ title });
   if (category) q.set("category", category);
   return `/api/og?${q.toString()}`;
}
