"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
   ArrowLeftRight,
   Braces,
   ChevronDown,
   KeyRound,
   Maximize2,
   Minimize2,
   Regex,
   Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { labSubItems, type NavToolIcon } from "@/components/header/nav-items";
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import SectionHeading from "@/components/ui/section-heading";
import { useFullView } from "./FullViewContext";

const ICONS: Record<NavToolIcon, typeof Send> = {
   api: Send,
   json: Braces,
   jwt: KeyRound,
   regex: Regex,
   codec: ArrowLeftRight,
};

interface ToolWorkspaceProps {
   icon: NavToolIcon;
   title: string;
   highlight?: string;
   description: string;
   badge?: string;
   children: ReactNode;
}

export default function ToolWorkspace({
   icon,
   title,
   highlight,
   description,
   badge,
   children,
}: ToolWorkspaceProps) {
   const { fullView, setFullView } = useFullView();
   const pathname = usePathname();
   const Icon = ICONS[icon];

   useEffect(() => {
      if (!fullView) return;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key === "Escape") {
            setFullView(false);
         }
      };
      window.addEventListener("keydown", onKeyDown);

      return () => {
         document.body.style.overflow = prevOverflow;
         window.removeEventListener("keydown", onKeyDown);
      };
   }, [fullView, setFullView]);

   const toolSwitcher = (
      <DropdownMenu>
         <DropdownMenuTrigger asChild>
            <button
               type="button"
               className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
               <span>Switch tool</span>
               <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
         </DropdownMenuTrigger>
         <DropdownMenuContent
            align="end"
            sideOffset={6}
            className="z-[100] w-64 border-hairline bg-surface p-1.5 shadow-xl">
            {labSubItems.map((item) => {
               const ItemIcon = item.icon ? ICONS[item.icon] : Send;
               const active = pathname === item.path;
               return (
                  <DropdownMenuItem key={item.path} asChild className="p-0 focus:bg-transparent">
                     <Link
                        href={item.path}
                        className={cn(
                           "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                           active
                              ? "bg-signal-soft font-medium text-signal"
                              : "text-fg hover:bg-surface-2"
                        )}>
                        <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                           <span className="ml-auto font-mono text-[10px] text-fg-subtle">{item.badge}</span>
                        )}
                     </Link>
                  </DropdownMenuItem>
               );
            })}
         </DropdownMenuContent>
      </DropdownMenu>
   );

   const fullViewButton = (
      <button
         type="button"
         onClick={() => setFullView((v) => !v)}
         title={fullView ? "Exit Full View (Esc)" : "Expand to Full Width & Height"}
         className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors",
            fullView
               ? "border-signal/40 bg-signal-soft text-signal hover:bg-signal/15"
               : "border-hairline bg-surface text-fg-muted hover:border-hairline-strong hover:bg-surface-2 hover:text-fg"
         )}>
         {fullView ? (
            <>
               <Minimize2 className="h-3.5 w-3.5" />
               <span>Exit</span>
               <kbd className="ml-0.5 hidden rounded border border-signal/30 bg-surface px-1 font-mono text-[10px] text-signal sm:inline">
                  ESC
               </kbd>
            </>
         ) : (
            <>
               <Maximize2 className="h-3.5 w-3.5" />
               <span>Full view</span>
            </>
         )}
      </button>
   );

   if (fullView) {
      return (
         <div className="fixed inset-0 z-[60] flex flex-col bg-canvas">
            <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-hairline bg-surface px-4">
               <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-signal" strokeWidth={1.75} />
                  <h1 className="truncate text-[14px] font-semibold tracking-[-0.015em] text-fg">
                     {title}
                     {highlight ? ` ${highlight}` : ""}
                  </h1>
                  {badge && (
                     <span className="hidden font-mono text-[11px] text-fg-subtle sm:inline">
                        · {badge}
                     </span>
                  )}
               </div>

               <div className="flex shrink-0 items-center gap-2">
                  {toolSwitcher}
                  {fullViewButton}
               </div>
            </header>

            <div className="flex-1 overflow-auto p-4">
               <div className="flex min-h-full w-full flex-col">{children}</div>
            </div>
         </div>
      );
   }

   return (
      <section className="pb-24 pt-[calc(var(--header-h)+64px)] lg:pb-32">
         <div className="main-container">
            <SectionHeading
               as="h1"
               badge={`Labs · ${badge ?? title}`}
               title={title}
               highlight={highlight}
               description={description}
               action={
                  <div className="flex shrink-0 items-center gap-2">
                     {toolSwitcher}
                     {fullViewButton}
                  </div>
               }
            />

            {/* Tool Workspace */}
            <div>{children}</div>
         </div>
      </section>
   );
}
