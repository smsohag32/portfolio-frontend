import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import ThemeFavicon from "@/components/ThemeFavicon";
import { SITE_URL, site } from "@/lib/site";
import { ogUrl, personSchema, websiteSchema } from "@/lib/seo";
import "./globals.css";

const geistSans = localFont({
   src: "./fonts/GeistVF.woff",
   variable: "--font-geist-sans",
   weight: "100 900",
   display: "swap",
   preload: true,
});

const geistMono = localFont({
   src: "./fonts/GeistMonoVF.woff",
   variable: "--font-geist-mono",
   weight: "100 900",
   display: "swap",
   preload: true,
});

const defaultOg = ogUrl("Full Stack Software Engineer", "Portfolio");

export const metadata: Metadata = {
   metadataBase: new URL(SITE_URL),
   title: {
      default: "Sohag Sheik · Full Stack Software Engineer",
      template: "%s · Sohag Sheik",
   },
   description:
      "Sohag Sheik — Full Stack Software Engineer specializing in frontend architecture, UI/UX interfaces, system design, and enterprise fintech web applications with React, Next.js, TypeScript, and Node.js.",
   keywords: [
      "Sohag Sheik",
      "Sohag Sheik portfolio",
      "Sohag Sheik software engineer",
      "Sohag Sheik developer",
      "smsohag32",
      "PaperFlow AI",
      "Full Stack Software Engineer",
      "Frontend Architect",
      "Frontend System Design",
      "UI/UX Interface Engineering",
      "Fintech Software Engineer",
      "Enterprise Web Application Developer",
      "React Developer",
      "Next.js Developer",
      "TypeScript Engineer",
      "Node.js Full Stack Developer",
      "Software Engineer Bangladesh",
      "Software Engineer Dhaka",
      "Remote Full Stack Engineer",
   ],
   authors: [{ name: site.fullName, url: SITE_URL }],
   creator: site.fullName,
   publisher: site.fullName,
   category: "technology",
   alternates: {
      canonical: "/",
      types: {
         "application/rss+xml": `${SITE_URL}/rss.xml`,
      },
   },
   robots: {
      index: true,
      follow: true,
      googleBot: {
         index: true,
         follow: true,
         "max-image-preview": "large",
         "max-snippet": -1,
         "max-video-preview": -1,
      },
   },
   openGraph: {
      type: "website",
      siteName: site.name,
      url: SITE_URL,
      locale: "en_US",
      title: "Sohag Sheik · Full Stack Software Engineer",
      description:
         "Full Stack Software Engineer building scalable web applications, intuitive UI/UX interfaces, and enterprise fintech solutions with React, Next.js, TypeScript, and Node.js.",
      images: [
         {
            url: defaultOg,
            width: 1200,
            height: 630,
            alt: "Sohag Sheik — Full Stack Software Engineer",
         },
      ],
   },
   twitter: {
      card: "summary_large_image",
      title: "Sohag Sheik · Full Stack Software Engineer",
      description:
         "Full Stack Software Engineer specializing in frontend architecture, UI/UX interfaces, system design, and enterprise fintech applications.",
      images: [defaultOg],
   },
   icons: {
      icon: [{ url: "/favicon.svg?v=2", type: "image/svg+xml" }],
      shortcut: "/favicon.svg?v=2",
   },
};

export const viewport: Viewport = {
   themeColor: [
      { media: "(prefers-color-scheme: light)", color: "#fafafa" },
      { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
   ],
};

// Flags JS before first paint so scroll-reveal styles never hide content
// for visitors without JavaScript.
const jsFlag = `document.documentElement.classList.add('js')`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return (
      <html
         lang="en"
         suppressHydrationWarning
         className={`${geistSans.variable} ${geistMono.variable}`}>
         <head>
            <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
            <script
               type="application/ld+json"
               dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                     "@context": "https://schema.org",
                     "@graph": [personSchema, websiteSchema],
                  }),
               }}
            />
         </head>
         <body className="min-h-screen bg-canvas font-sans text-fg antialiased">
            <ThemeProvider
               attribute="class"
               defaultTheme="system"
               enableSystem
               disableTransitionOnChange>
               <ThemeFavicon />
               {children}
            </ThemeProvider>
         </body>
      </html>
   );
}
