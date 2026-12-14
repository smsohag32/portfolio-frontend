"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ProjectPlaceholder from "@/components/illustrations/ProjectPlaceholder";

const pad = (n: number) => String(n).padStart(2, "0");

function StageNavButton({
   dir,
   onClick,
   className,
}: {
   dir: "prev" | "next";
   onClick: () => void;
   className?: string;
}) {
   const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
   return (
      <button
         type="button"
         onClick={(e) => {
            e.stopPropagation();
            onClick();
         }}
         aria-label={dir === "prev" ? "Previous screenshot" : "Next screenshot"}
         className={cn(
            "grid h-9 w-9 place-items-center rounded-full border border-hairline-strong bg-surface/90 text-fg backdrop-blur-md transition-all duration-200 ease-out hover:border-fg-subtle hover:bg-surface active:scale-95",
            className
         )}>
         <Icon className="h-4 w-4" strokeWidth={1.75} />
      </button>
   );
}

export default function ProjectGallery({
   images,
   name,
   blur,
}: {
   images: string[];
   name: string;
   blur?: string;
}) {
   const [active, setActive] = useState(0);
   const [open, setOpen] = useState(false);
   const touchX = useRef<number | null>(null);
   const thumbs = useRef<HTMLDivElement>(null);
   const count = images.length;

   const go = useCallback(
      (delta: number) => setActive((i) => (i + delta + count) % count),
      [count]
   );

   useEffect(() => {
      const el = thumbs.current?.children[active] as HTMLElement | undefined;
      el?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
   }, [active]);

   if (count === 0) {
      return (
         <div className="h-[260px] overflow-hidden rounded-2xl border border-hairline bg-surface sm:h-[380px] lg:h-[440px]">
            <ProjectPlaceholder className="h-full w-full" />
         </div>
      );
   }

   const onKey = (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
   };

   const swipe = {
      onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
      onTouchEnd: (e: React.TouchEvent) => {
         if (touchX.current === null) return;
         const dx = e.changedTouches[0].clientX - touchX.current;
         if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
         touchX.current = null;
      },
   };

   return (
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
         <figure
            className="overflow-hidden rounded-2xl border border-hairline bg-surface"
            aria-roledescription="carousel"
            aria-label={`${name} screenshots`}>
            {/* Compact Header Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-hairline px-4 py-2.5 sm:px-5">
               <p className="meta tabular-nums" aria-live="polite">
                  Preview <span className="text-fg">{pad(active + 1)}</span> / {pad(count)}
               </p>

               <div className="flex items-center gap-2">
                  {count > 1 && (
                     <div className="flex items-center gap-1 border-r border-hairline pr-2">
                        <button
                           type="button"
                           onClick={() => go(-1)}
                           aria-label="Previous screenshot"
                           className="grid h-7 w-7 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
                           <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                           type="button"
                           onClick={() => go(1)}
                           aria-label="Next screenshot"
                           className="grid h-7 w-7 place-items-center rounded-md border border-hairline text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg">
                           <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                     </div>
                  )}

                  <DialogPrimitive.Trigger
                     className="meta inline-flex items-center gap-1.5 rounded-md border border-hairline px-2.5 py-1 text-fg-muted transition-colors hover:border-hairline-strong hover:bg-surface-2 hover:text-fg"
                     aria-label="View full screen">
                     <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
                     <span>Full view</span>
                  </DialogPrimitive.Trigger>
               </div>
            </div>

            {/* Viewport-friendly Stage + Side Thumbnail Rail on Desktop */}
            <div
               className={cn(
                  "grid grid-cols-1",
                  count > 1 && "lg:grid-cols-[1fr_176px]"
               )}>
               {/* Main Stage */}
               <div
                  tabIndex={0}
                  onKeyDown={onKey}
                  {...swipe}
                  className="group relative h-[230px] w-full overflow-hidden bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal sm:h-[360px] lg:h-[460px]">
                  {images.map((src, i) => (
                     <Image
                        key={src}
                        src={src}
                        alt={`${name}, screen ${i + 1} of ${count}`}
                        fill
                        priority={i === 0}
                        placeholder={i === 0 && blur ? "blur" : "empty"}
                        blurDataURL={i === 0 ? blur : undefined}
                        sizes="(min-width: 1152px) 920px, 100vw"
                        className={cn(
                           "object-contain p-2 transition-all duration-300 ease-out sm:p-4",
                           i === active
                              ? "scale-100 opacity-100"
                              : "pointer-events-none scale-[0.985] opacity-0"
                        )}
                        aria-hidden={i !== active}
                     />
                  ))}

                  {/* Click-to-zoom trigger */}
                  <DialogPrimitive.Trigger
                     className="absolute inset-0 cursor-zoom-in"
                     tabIndex={-1}
                     aria-hidden
                  />

                  {count > 1 && (
                     <>
                        <StageNavButton
                           dir="prev"
                           onClick={() => go(-1)}
                           className="absolute left-3 top-1/2 -translate-y-1/2 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                        />
                        <StageNavButton
                           dir="next"
                           onClick={() => go(1)}
                           className="absolute right-3 top-1/2 -translate-y-1/2 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                        />
                     </>
                  )}
               </div>

               {/* Thumbnail Rail (vertical on lg+, horizontal strip on mobile/tablet) */}
               {count > 1 && (
                  <div
                     ref={thumbs}
                     className="flex gap-2.5 overflow-x-auto border-t border-hairline bg-surface p-3 lg:h-[460px] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:border-l lg:border-t-0"
                     aria-label="Choose screenshot">
                     {images.map((src, i) => (
                        <button
                           key={src}
                           type="button"
                           onClick={() => setActive(i)}
                           aria-pressed={i === active}
                           aria-label={`Show screen ${i + 1}`}
                           className={cn(
                              "group/thumb relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-lg border bg-surface-2 transition-all duration-200 lg:w-full",
                              i === active
                                 ? "border-signal ring-2 ring-signal/25 opacity-100"
                                 : "border-hairline opacity-60 hover:border-hairline-strong hover:opacity-100"
                           )}>
                           <Image
                              src={src}
                              alt=""
                              fill
                              sizes="160px"
                              className="object-cover object-top transition-transform duration-300 group-hover/thumb:scale-[1.03]"
                           />
                           <span
                              className={cn(
                                 "absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums backdrop-blur-sm",
                                 i === active
                                    ? "bg-fg text-canvas"
                                    : "bg-surface/85 text-fg-muted"
                              )}>
                              {pad(i + 1)}
                           </span>
                        </button>
                     ))}
                  </div>
               )}
            </div>
         </figure>

         {/* Full-screen Lightbox */}
         <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-canvas/95 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <DialogPrimitive.Content
               onKeyDown={onKey}
               {...swipe}
               className="fixed inset-0 z-[60] flex flex-col outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0">
               <div className="flex items-center justify-between gap-4 border-b border-hairline bg-surface/80 px-4 py-3 backdrop-blur-md sm:px-6">
                  <DialogPrimitive.Title className="truncate text-[14px] font-medium text-fg">
                     {name}
                     <span className="meta ml-3 tabular-nums">
                        {pad(active + 1)} / {pad(count)}
                     </span>
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="sr-only">
                     Use the arrow keys to move between screenshots. Press Escape to close.
                  </DialogPrimitive.Description>
                  <DialogPrimitive.Close
                     className="grid h-9 w-9 place-items-center rounded-full border border-hairline-strong bg-surface text-fg transition-colors hover:border-fg-subtle"
                     aria-label="Close full view">
                     <X className="h-4 w-4" strokeWidth={1.75} />
                  </DialogPrimitive.Close>
               </div>

               <div className="relative flex-1">
                  <Image
                     key={images[active]}
                     src={images[active]}
                     alt={`${name}, screen ${active + 1} of ${count}`}
                     fill
                     sizes="100vw"
                     quality={95}
                     className="object-contain p-4 sm:p-10"
                  />
                  {count > 1 && (
                     <>
                        <StageNavButton
                           dir="prev"
                           onClick={() => go(-1)}
                           className="absolute left-3 top-1/2 -translate-y-1/2 sm:left-6"
                        />
                        <StageNavButton
                           dir="next"
                           onClick={() => go(1)}
                           className="absolute right-3 top-1/2 -translate-y-1/2 sm:right-6"
                        />
                     </>
                  )}
               </div>

               {count > 1 && (
                  <div className="flex justify-center gap-2.5 border-t border-hairline bg-surface/80 p-3 backdrop-blur-md">
                     {images.map((src, i) => (
                        <button
                           key={src}
                           type="button"
                           onClick={() => setActive(i)}
                           aria-label={`Show screen ${i + 1}`}
                           aria-pressed={i === active}
                           className={cn(
                              "relative aspect-[16/10] w-16 overflow-hidden rounded-md border transition-all sm:w-24",
                              i === active
                                 ? "border-signal ring-2 ring-signal/25 opacity-100"
                                 : "border-hairline opacity-50 hover:opacity-100"
                           )}>
                           <Image src={src} alt="" fill sizes="96px" className="object-cover object-top" />
                        </button>
                     ))}
                  </div>
               )}
            </DialogPrimitive.Content>
         </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
   );
}
