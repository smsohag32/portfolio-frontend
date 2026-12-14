import Link from "next/link";
import Logo from "@/components/header/Logo";
import { navItems } from "@/components/header/nav-items";
import { site } from "@/lib/site";

const elsewhere = [
   { label: "GitHub", href: site.github },
   { label: "LinkedIn", href: site.linkedin },
   { label: "Calendly", href: site.calendly },
];

const expertise = [
   "Frontend system design",
   "Enterprise applications",
   "Fintech solutions",
   "UI/UX & design systems",
   "REST & WebSocket APIs",
];

export default function Footer() {
   const year = new Date().getFullYear();

   return (
      <footer className="border-t border-hairline bg-surface">
         <div className="main-container pb-10 pt-16">
            <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
               <div className="col-span-2 lg:col-span-5">
                  <Logo />
                  <p className="mt-5 max-w-sm text-[15px] leading-[1.65] text-fg-muted">
                     Sohag Sheik — Full Stack Software Engineer building scalable web applications,
                     UI/UX systems, and enterprise fintech platforms.
                  </p>
                  <a
                     href={`mailto:${site.email}`}
                     className="link mt-6 inline-block text-[15px] font-medium">
                     {site.email}
                  </a>
               </div>

               <FooterColumn
                  title="Pages"
                  className="lg:col-span-2">
                  {navItems.map((item) => (
                     <li key={item.path}>
                        <Link
                           href={item.path}
                           className="text-fg-muted transition-colors hover:text-fg">
                           {item.label}
                        </Link>
                     </li>
                  ))}
               </FooterColumn>

               <FooterColumn
                  title="Focus"
                  className="lg:col-span-3">
                  {expertise.map((item) => (
                     <li
                        key={item}
                        className="text-fg-muted">
                        {item}
                     </li>
                  ))}
               </FooterColumn>

               <FooterColumn
                  title="Elsewhere"
                  className="lg:col-span-2">
                  {elsewhere.map((item) => (
                     <li key={item.label}>
                        <a
                           href={item.href}
                           target="_blank"
                           rel="me noopener noreferrer"
                           className="text-fg-muted transition-colors hover:text-fg">
                           {item.label}
                           <span
                              aria-hidden="true"
                              className="ml-1 text-fg-subtle">
                              ↗
                           </span>
                        </a>
                     </li>
                  ))}
               </FooterColumn>
            </div>

            <div className="mt-16 flex flex-col gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
               <p className="meta">
                  © {year} {site.fullName} · {site.location}
               </p>
               <div className="flex items-center gap-5">
                  <a
                     href="/rss.xml"
                     className="meta transition-colors hover:text-fg">
                     RSS
                  </a>
                  <a
                     href="/llms.txt"
                     className="meta transition-colors hover:text-fg">
                     llms.txt
                  </a>
                  <a
                     href="#"
                     className="meta transition-colors hover:text-fg">
                     Back to top ↑
                  </a>
               </div>
            </div>
         </div>
      </footer>
   );
}

function FooterColumn({
   title,
   className,
   children,
}: {
   title: string;
   className?: string;
   children: React.ReactNode;
}) {
   return (
      <div className={className}>
         <h2 className="kicker">{title}</h2>
         <ul className="mt-5 space-y-2.5 text-[14.5px]">{children}</ul>
      </div>
   );
}
