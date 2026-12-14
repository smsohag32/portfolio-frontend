import SectionHeading from "@/components/ui/section-heading";
import SandpackEditor from "./SandpackEditor";

const defaultCode = `// Edit and the console re-runs.
const engineer = {
  name: "Sohag Sheik",
  role: "Full Stack Engineer",
  years: 3,
  stack: ["React", "Next.js", "TypeScript", "Node.js"],
  openToWork: true,
};

const summary = ({ name, role, years }) => \`\${name} · \${role} · \${years}+ yrs\`;

console.log(summary(engineer));
console.log("Stack:", engineer.stack.join(" · "));
`;

export default function Playground() {
   return (
      <section className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge="Live editor"
               title="JavaScript"
               highlight="Playground"
               description="Write and run JavaScript in the browser. Output streams to the console below the editor."
            />

            <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
               <div className="flex h-10 items-center justify-between border-b border-hairline px-4">
                  <span className="meta">index.js</span>
                  <span className="meta">sandboxed · runs locally</span>
               </div>
               <SandpackEditor code={defaultCode} />
            </div>
         </div>
      </section>
   );
}
