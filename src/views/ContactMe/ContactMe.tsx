import SectionHeading from "@/components/ui/section-heading";
import CopyButton from "@/components/ui/copy-button";
import { site } from "@/lib/site";
import ContactForm from "./ContactForm";

const channels = [
   { label: "Phone", value: site.phone, href: site.phoneHref },
   { label: "Call", value: "Book 30 minutes", href: site.calendly, external: true },
   { label: "LinkedIn", value: "in/sohagsheik", href: site.linkedin, external: true },
   { label: "GitHub", value: "smsohag32", href: site.github, external: true },
];

interface ContactMeProps {
   /** Render the heading as the page h1 (Contact page) instead of h2 (Home section) */
   isPage?: boolean;
   index?: string;
}

export default function ContactMe({ isPage = false, index }: ContactMeProps) {
   return (
      <section
         id="contact"
         className={
            isPage
               ? "pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32"
               : "border-t border-hairline py-24 lg:py-32"
         }>
         <div className="main-container">
            <SectionHeading
               as={isPage ? "h1" : "h2"}
               index={index}
               badge="Contact"
               title="Let's work"
               highlight="together"
               description="Open to full-time roles, freelance projects and technical collaborations. I usually reply within a day."
            />

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
               <aside className="lg:col-span-5">
                  <p className="kicker">Email</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                     <a
                        href={`mailto:${site.email}`}
                        className="link text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                        {site.email}
                     </a>
                     <CopyButton
                        value={site.email}
                        label="Copy"
                     />
                  </div>

                  <ul className="mt-10 border-t border-hairline">
                     {channels.map((c) => (
                        <li
                           key={c.label}
                           className="border-b border-hairline">
                           <a
                              href={c.href}
                              target={c.external ? "_blank" : undefined}
                              rel={c.external ? "noopener noreferrer" : undefined}
                              className="group flex items-center justify-between gap-4 py-4">
                              <span className="meta w-24 shrink-0">{c.label}</span>
                              <span className="flex-1 truncate text-[15px] text-fg">{c.value}</span>
                              <span
                                 aria-hidden="true"
                                 className="text-fg-subtle transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-fg">
                                 ↗
                              </span>
                           </a>
                        </li>
                     ))}
                  </ul>

                  <p className="meta mt-6">
                     {site.location} · {site.timezone} · Remote friendly
                  </p>
               </aside>

               <div className="lg:col-span-7">
                  <ContactForm />
               </div>
            </div>
         </div>
      </section>
   );
}
