"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Logo from "@/components/header/Logo";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { logoutUser } from "@/redux-store/slice/authSlice";
import type { AppDispatch } from "@/redux-store";
import { cn } from "@/lib/utils";

const links = [
   { href: "/admin/blogs", label: "Blogs" },
   { href: "/dashboard/sohag/projects", label: "Projects" },
];

export default function AdminBar() {
   const pathname = usePathname();
   const router = useRouter();
   const dispatch = useDispatch<AppDispatch>();

   return (
      <header className="sticky top-0 z-40 border-b border-hairline bg-[color-mix(in_srgb,var(--canvas)_88%,transparent)] backdrop-blur-md">
         <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-5">
            <Logo />
            <span className="meta hidden sm:inline">Admin</span>
            <nav className="flex items-center gap-1">
               {links.map((l) => (
                  <Link
                     key={l.href}
                     href={l.href}
                     className={cn(
                        "rounded-full px-3 py-1.5 text-[13.5px] font-medium transition-colors",
                        pathname.startsWith(l.href)
                           ? "bg-surface-2 text-fg"
                           : "text-fg-muted hover:text-fg"
                     )}>
                     {l.label}
                  </Link>
               ))}
            </nav>
            <div className="ml-auto flex items-center gap-1">
               <Link
                  href="/blogs"
                  target="_blank"
                  className="btn-ghost h-8 px-3 text-[13px]">
                  View site ↗
               </Link>
               <ThemeToggle />
               <button
                  type="button"
                  onClick={() => {
                     dispatch(logoutUser());
                     router.replace("/authentication");
                  }}
                  className="btn-ghost h-8 px-3 text-[13px]">
                  Sign out
               </button>
            </div>
         </div>
      </header>
   );
}
