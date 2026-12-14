import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import ThemeFavicon from "@/components/ThemeFavicon";
import { SITE_URL } from "@/lib/site";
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

export const metadata: Metadata = {
   metadataBase: new URL(SITE_URL),
   title: {
      default: "Sohag Sheik · Full Stack Engineer",
      template: "%s · Sohag Sheik",
   },
   description:
      "Full stack engineer building enterprise fintech dashboards and fast, accessible interfaces with React, Next.js, TypeScript and Node.js.",
   authors: [{ name: "Sohag Sheik", url: SITE_URL }],
   openGraph: {
      type: "website",
      siteName: "Sohag Sheik",
      url: SITE_URL,
      locale: "en_US",
   },
   twitter: { card: "summary_large_image" },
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
