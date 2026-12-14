"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useScrollEffect } from "@/hooks/useScrollEffect";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Logo from "./Logo";
import { navItems } from "./nav-items";

const isPathActive = (pathname: string, path: string) =>
   path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

export default function Header() {
   const isScrolled = useScrollEffect(8);
   const pathname = usePathname();

   return (
      <header
         className={cn(
            "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ease-out",
            isScrolled
               ? "border-hairline bg-[color-mix(in_srgb,var(--canvas)_82%,transparent)] backdrop-blur-md backdrop-saturate-150"
               : "border-transparent bg-canvas"
         )}>
         <div className="main-container flex h-16 items-center justify-between gap-6">
            <Logo />
            <DesktopNav pathname={pathname} />
            <div className="flex items-center gap-1.5">
               <ThemeToggle />
               <Link
                  href="/contact-me"
                  className="btn-primary group hidden h-9 px-4 lg:inline-flex">
                  Let&apos;s talk
                  <ArrowUpRight
                     className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px"
                     strokeWidth={2}
                  />
               </Link>
               <MobileNav pathname={pathname} />
            </div>
         </div>
      </header>
   );
}

function DesktopNav({ pathname }: { pathname: string }) {
   return (
      <nav
         aria-label="Main"
         className="hidden items-center gap-0.5 rounded-full border border-hairline bg-surface p-1 md:flex">
         {navItems.map((item) => {
            const active = isPathActive(pathname, item.path);
            return (
               <Link
                  key={item.path}
                  href={item.path}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                     "rounded-full px-3 py-1.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-150 lg:px-3.5",
                     active
                        ? "bg-surface-2 text-fg"
                        : "text-fg-muted hover:text-fg"
                  )}>
                  {item.label}
               </Link>
            );
         })}
      </nav>
   );
}

function MobileNav({ pathname }: { pathname: string }) {
   const [isOpen, setIsOpen] = useState(false);

   return (
      <Sheet
         open={isOpen}
         onOpenChange={setIsOpen}>
         <SheetTrigger asChild>
            <button
               type="button"
               className="inline-flex h-9 w-9 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg md:hidden">
               <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-hidden="true">
                  <path
                     d="M2 5h12M2 11h12"
                     stroke="currentColor"
                     strokeWidth="1.25"
                     strokeLinecap="round"
                  />
               </svg>
               <span className="sr-only">Open menu</span>
            </button>
         </SheetTrigger>
         <SheetContent
            side="right"
            className="flex w-[300px] flex-col border-l border-hairline bg-canvas sm:w-[360px]">
            <SheetHeader>
               <SheetTitle className="text-left">
                  <Logo />
               </SheetTitle>
            </SheetHeader>
            <nav
               aria-label="Mobile"
               className="mt-6 flex flex-col">
               {navItems.map((item, i) => {
                  const active = isPathActive(pathname, item.path);
                  return (
                     <Link
                        key={item.path}
                        href={item.path}
                        onClick={() => setIsOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                           "flex items-center justify-between border-b border-hairline py-3.5 text-[15px] font-medium tracking-[-0.01em] transition-colors",
                           active ? "text-fg" : "text-fg-muted hover:text-fg"
                        )}>
                        {item.label}
                        <span className="meta">{String(i + 1).padStart(2, "0")}</span>
                     </Link>
                  );
               })}
            </nav>
            <Link
               href="/contact-me"
               onClick={() => setIsOpen(false)}
               className="btn-primary mt-auto w-full">
               Let&apos;s talk
               <ArrowUpRight className="h-4 w-4" />
            </Link>
         </SheetContent>
      </Sheet>
   );
}
