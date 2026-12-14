"use client";

import { type FormEvent, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";

/**
 * There is no mail backend, so the form composes a pre-filled email in the
 * visitor's mail client instead of pretending to send.
 */
export default function ContactForm() {
   const [opened, setOpened] = useState(false);

   const onSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const subject = String(data.get("subject") || "").trim() || `Hello from ${name}`;
      const message = String(data.get("message") || "").trim();
      const body = `${message}\n\n— ${name}${email ? ` (${email})` : ""}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setOpened(true);
   };

   return (
      <form
         onSubmit={onSubmit}
         className="panel p-6 sm:p-8">
         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
               id="contact-name"
               label="Name">
               <input
                  id="contact-name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Sohag"
                  className="field"
               />
            </Field>
            <Field
               id="contact-email"
               label="Email">
               <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="sohag@company.com"
                  className="field"
               />
            </Field>
         </div>
         <Field
            id="contact-subject"
            label="Subject"
            className="mt-5">
            <input
               id="contact-subject"
               name="subject"
               placeholder="Role, project or collaboration"
               className="field"
            />
         </Field>
         <Field
            id="contact-message"
            label="Message"
            className="mt-5">
            <textarea
               id="contact-message"
               name="message"
               required
               rows={6}
               placeholder="A few lines about the work, timeline and team."
               className="field resize-none"
            />
         </Field>

         <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p
               className="meta"
               aria-live="polite">
               {opened ? "Your mail app should be open with the message." : "Opens in your mail app."}
            </p>
            <button
               type="submit"
               className="btn-primary group">
               Compose email
               <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px"
                  strokeWidth={1.75}
               />
            </button>
         </div>
      </form>
   );
}

function Field({
   id,
   label,
   className,
   children,
}: {
   id: string;
   label: string;
   className?: string;
   children: React.ReactNode;
}) {
   return (
      <div className={className}>
         <label
            htmlFor={id}
            className="mb-2 block text-[13.5px] font-medium text-fg">
            {label}
         </label>
         {children}
      </div>
   );
}
