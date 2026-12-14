"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
   ArrowLeftRight,
   ArrowUpRight,
   Braces,
   ChevronDown,
   KeyRound,
   Regex,
   Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useScrollEffect } from "@/hooks/useScrollEffect";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Logo from "./Logo";
import { navItems, type NavItem, type NavToolIcon } from "./nav-items";

const TOOL_ICONS: Record<NavToolIcon, typeof Send> = {
   api: Send,
   json: Braces,
   jwt: KeyRound,
   regex: Regex,
   codec: ArrowLeftRight,
};

const isPathActive = (pathname: string, path: string) =>
   path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

const isItemActive = (pathname: string, item: NavItem) =>
   item.children
      ? item.children.some((c) => isPathActive(pathname, c.path))
      : isPathActive(pathname, item.path);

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
   const [openMenu, setOpenMenu] = useState<string | null>(null);
   const navRef = useRef<HTMLElement>(null);

   useEffect(() => {
      setOpenMenu(null);
   }, [pathname]);

   useEffect(() => {
      const onClickOutside = (e: MouseEvent) => {
         if (navRef.current && !navRef.current.contains(e.target as Node)) {
            setOpenMenu(null);
         }
      };
      document.addEventListener("mousedown", onClickOutside);
      return () => document.removeEventListener("mousedown", onClickOutside);
   }, []);

   return (
      <nav
         ref={navRef}
         aria-label="Main"
         className="hidden items-center gap-0.5 rounded-full border border-hairline bg-surface p-1 md:flex">
         {navItems.map((item) => {
            const active = isItemActive(pathname, item);
            if (item.children) {
               const isOpen = openMenu === item.label;
               return (
                  <div
                     key={item.label}
                     className="relative"
                     onMouseEnter={() => setOpenMenu(item.label)}
                     onMouseLeave={() => setOpenMenu(null)}>
                     <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenMenu(isOpen ? null : item.label)}
                        className={cn(
                           "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-150 lg:px-3.5",
                           active || isOpen
                              ? "bg-surface-2 text-fg"
                              : "text-fg-muted hover:text-fg"
                        )}>
                        {item.label}
                        <ChevronDown
                           className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isOpen && "rotate-180"
                           )}
                           strokeWidth={1.75}
                        />
                     </button>

                     {isOpen && (
                        <div className="absolute left-1/2 top-full z-50 w-[520px] -translate-x-1/2 pt-2.5">
                           <div className="panel overflow-hidden p-2 shadow-xl shadow-black/15 dark:shadow-black/45">
                              <div className="flex items-center justify-between border-b border-hairline px-2.5 pb-2 pt-1">
                                 <span className="kicker text-[10.5px]">Developer Tools</span>
                                 <span className="meta text-[11px]">{item.children.length} standalone labs</span>
                              </div>
                              <div className="mt-2 grid grid-cols-2 gap-1.5">
                                 {item.children.map((sub) => {
                                    const subActive = isPathActive(pathname, sub.path);
                                    const Icon = sub.icon ? TOOL_ICONS[sub.icon] : null;
                                    return (
                                       <Link
                                          key={sub.path}
                                          href={sub.path}
                                          onClick={() => setOpenMenu(null)}
                                          className={cn(
                                             "group relative flex items-start gap-3 rounded-xl border p-2.5 transition-all duration-200 ease-out",
                                             subActive
                                                ? "border-signal/35 bg-signal-soft text-fg"
                                                : "border-transparent hover:border-hairline-strong hover:bg-surface-2"
                                          )}>
                                          {Icon && (
                                             <span
                                                className={cn(
                                                   "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200",
                                                   subActive
                                                      ? "border-signal/30 bg-surface text-signal"
                                                      : "border-hairline bg-surface-2/80 text-fg-muted group-hover:border-signal/30 group-hover:bg-surface group-hover:text-signal"
                                                )}>
                                                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                                             </span>
                                          )}
                                          <span className="min-w-0 flex-1">
                                             <span className="flex items-center justify-between gap-1.5 text-[13px] font-medium text-fg transition-colors duration-150 group-hover:text-signal">
                                                <span className="truncate">{sub.label}</span>
                                                <ArrowUpRight
                                                   className={cn(
                                                      "h-3.5 w-3.5 shrink-0 transition-all duration-200 ease-out",
                                                      subActive
                                                         ? "text-signal opacity-100"
                                                         : "-translate-x-1 text-fg-subtle opacity-0 group-hover:translate-x-0 group-hover:text-signal group-hover:opacity-100"
                                                   )}
                                                   strokeWidth={1.75}
                                                />
                                             </span>
                                             <span className="mt-0.5 block text-[11.5px] leading-snug text-fg-muted transition-colors duration-150 group-hover:text-fg/80">
                                                {sub.description}
                                             </span>
                                          </span>
                                       </Link>
                                    );
                                 })}
                              </div>
                           </div>
                        </div>
                     )}
                  </div>
               );
            }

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
                  const active = isItemActive(pathname, item);
                  if (item.children) {
                     return (
                        <div
                           key={item.label}
                           className="border-b border-hairline py-3">
                           <div className="flex items-center justify-between">
                              <span className="text-[15px] font-medium text-fg">
                                 {item.label}
                              </span>
                              <span className="meta">{String(i + 1).padStart(2, "0")}</span>
                           </div>
                           <div className="mt-2 space-y-1 pl-2">
                              {item.children.map((sub) => {
                                 const subActive = isPathActive(pathname, sub.path);
                                 return (
                                    <Link
                                       key={sub.path}
                                       href={sub.path}
                                       onClick={() => setIsOpen(false)}
                                       className={cn(
                                          "group flex items-center justify-between rounded-lg px-2.5 py-2 text-[14px] transition-all duration-150",
                                          subActive
                                             ? "bg-signal-soft font-medium text-signal"
                                             : "text-fg-muted hover:bg-surface-2 hover:text-fg"
                                       )}>
                                       <span>{sub.label}</span>
                                       <ArrowUpRight
                                          className={cn(
                                             "h-3.5 w-3.5 transition-transform duration-150",
                                             subActive
                                                ? "text-signal"
                                                : "text-fg-subtle group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                                          )}
                                          strokeWidth={1.75}
                                       />
                                    </Link>
                                 );
                              })}
                           </div>
                        </div>
                     );
                  }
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
