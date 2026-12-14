import { getPosts, getProjects } from "@/lib/api";
import { experiences } from "@/data/experience";
import { SITE_URL, site } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
   const [projects, posts] = await Promise.all([getProjects(), getPosts()]);

   const lines: string[] = [
      `# ${site.name} — Full Stack Software Engineer`,
      "",
      `> Official portfolio, software engineering case studies, and technical writing of ${site.name}, a Full Stack Software Engineer based in ${site.location}. Specializing in frontend architecture, UI/UX interface engineering, system design, and enterprise fintech web applications.`,
      "",
      "## Quick Facts",
      `- **Name**: ${site.name}`,
      `- **Role**: Full Stack Software Engineer (Associate Software Engineer at Project 2morrow Software Ltd.)`,
      `- **Location**: ${site.location} (${site.timezone})`,
      `- **Core Stack**: React, Next.js, TypeScript, JavaScript, Node.js, Express, NestJS, Tailwind CSS, Redux Toolkit, TanStack Query, PostgreSQL, MongoDB`,
      `- **Specialties**: Frontend System Design, Enterprise Fintech & Banking Applications, UI/UX Architecture, Real-Time WebSockets, Local-First Web Apps (WebGPU/WASM)`,
      `- **Website**: ${SITE_URL}`,
      `- **GitHub**: ${site.github}`,
      `- **LinkedIn**: ${site.linkedin}`,
      `- **Email**: ${site.email}`,
      "",
      "## Main Pages",
      `- [Home](${SITE_URL}/): Overview, hero, experience, skills, featured projects, and recent writing.`,
      `- [Portfolio](${SITE_URL}/portfolio): Complete catalog of shipped web applications, open-source tools, and case studies.`,
      `- [About](${SITE_URL}/about): Engineering philosophy, background, and verified certifications.`,
      `- [Experience](${SITE_URL}/experience): Full career timeline and engineering impact.`,
      `- [Blog](${SITE_URL}/blogs): Technical articles on frontend system design, performance, state management, and full-stack TypeScript.`,
      `- [API Client & cURL](${SITE_URL}/playground/api-client): Postman-style REST API and cURL runner with syntax-highlighted JSON formatting.`,
      `- [JSON → TS & Zod](${SITE_URL}/playground/json-schema): Convert JSON payloads into TypeScript interfaces and Zod validation schemas.`,
      `- [JWT Inspector](${SITE_URL}/playground/jwt): Decode JWT headers, payloads, and claims 100% locally in the browser.`,
      `- [Regex Lab](${SITE_URL}/playground/regex): Interactive regular expression tester with flags, capture groups, and live replace.`,
      `- [Base64 & URL Codec](${SITE_URL}/playground/codec): UTF-8 Base64, Base64URL, and URL component encoder/decoder.`,
      `- [Contact](${SITE_URL}/contact-me): Inquiries for engineering roles, consulting, and collaborations.`,
      `- [RSS Feed](${SITE_URL}/rss.xml): Syndicated engineering articles.`,
      "",
      "## Professional Experience",
      ...experiences.flatMap((exp) => [
         `### ${exp.title} — ${exp.company} (${exp.duration})`,
         ...exp.highlights.map((h) => `- ${h}`),
         `- **Skills**: ${exp.skills.join(", ")}`,
         "",
      ]),
   ];

   if (projects.length > 0) {
      lines.push("## Featured Projects");
      for (const p of projects) {
         const links = [
            p.link?.live ? `[Live](${p.link.live})` : null,
            p.link?.client ? `[Source](${p.link.client})` : null,
         ]
            .filter(Boolean)
            .join(" · ");
         lines.push(
            `- [${p.name}](${SITE_URL}/portfolio/${p._id}) (${p.type || p.category}): ${p.description}${links ? ` — ${links}` : ""}`
         );
      }
      lines.push("");
   }

   if (posts.length > 0) {
      lines.push("## Engineering Blog Posts");
      for (const post of posts) {
         lines.push(
            `- [${post.title}](${SITE_URL}/blogs/${post.slug}) (${post.category}, ${post.readingTime} min read): ${post.excerpt}`
         );
      }
      lines.push("");
   }

   return new Response(lines.join("\n"), {
      headers: {
         "Content-Type": "text/markdown; charset=utf-8",
         "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
   });
}
