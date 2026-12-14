"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { ArrowUpRight, LogOut, Plus } from "lucide-react";
import Logo from "@/components/header/Logo";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { logoutUser } from "@/redux-store/slice/authSlice";
import type { AppDispatch } from "@/redux-store";
import { cn } from "@/lib/utils";

const links = [
   { href: "/admin", label: "Overview", exact: true },
   { href: "/admin/projects", label: "Projects", exact: false },
   { href: "/admin/blogs", label: "Blogs", exact: false },
];

export default function AdminBar() {
   const pathname = usePathname();
   const router = useRouter();
   const dispatch = useDispatch<AppDispatch>();

   const isActive = (href: string, exact: boolean) =>
      exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

   return (
      <header className="sticky top-0 z-40 border-b border-hairline bg-[color-mix(in_srgb,var(--canvas)_88%,transparent)] backdrop-blur-md">
         <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6">
            <div className="flex items-center gap-5 min-w-0">
               <div className="flex items-center gap-2.5 shrink-0">
                  <Logo />
                  <span className="meta hidden rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 text-[10.5px] uppercase tracking-wider sm:inline">
                     Studio
                  </span>
               </div>

               <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Studio navigation">
                  {links.map((l) => (
                     <Link
                        key={l.href}
                        href={l.href}
                        className={cn(
                           "whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-medium transition-colors",
                           isActive(l.href, l.exact)
                              ? "bg-surface-2 text-fg"
                              : "text-fg-muted hover:text-fg"
                        )}>
                        {l.label}
                     </Link>
                  ))}
               </nav>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
               <Link
                  href="/admin/projects/new"
                  className="btn-primary hidden h-8 px-3.5 text-[12.5px] md:inline-flex">
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  New project
               </Link>
               <Link
                  href="/"
                  target="_blank"
                  className="btn-ghost hidden h-8 px-2.5 text-[13px] sm:inline-flex">
                  View site
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
               </Link>
               <ThemeToggle />
               <button
                  type="button"
                  onClick={() => {
                     dispatch(logoutUser());
                     router.replace("/sohag/login");
                  }}
                  aria-label="Sign out"
                  title="Sign out"
                  className="btn-ghost h-8 px-2.5 text-[13px]">
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Sign out</span>
               </button>
            </div>
         </div>
      </header>
   );
}
