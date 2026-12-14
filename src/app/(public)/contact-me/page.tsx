import type { Metadata } from "next";
import ContactMe from "@/views/ContactMe/ContactMe";

export const metadata: Metadata = {
   title: "Contact",
   description: "Get in touch about full-time roles, freelance projects or collaborations.",
   alternates: { canonical: "/contact-me" },
};

export default function ContactPage() {
   return <ContactMe isPage />;
}
