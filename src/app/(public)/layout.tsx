import Footer from "@/components/footer/Footer";
import Header from "@/components/header/Header";
import RevealObserver from "@/components/motion/RevealObserver";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return (
      <>
         <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">
            Skip to content
         </a>
         <Header />
         <main
            id="main"
            className="min-h-[65vh]">
            {children}
         </main>
         <Footer />
         <RevealObserver />
      </>
   );
}
