import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function EmptyArt() {
   const s = { vectorEffect: "non-scaling-stroke" as const, fill: "none" };
   return (
      <svg
         viewBox="0 0 240 150"
         width="240"
         height="150"
         aria-hidden="true"
         className="h-auto w-[200px] sm:w-[240px]">
         {/* stacked sheets */}
         <rect
            x="62"
            y="30"
            width="116"
            height="96"
            rx="8"
            stroke="var(--cover-faint)"
            strokeDasharray="4 5"
            {...s}
         />
         <rect
            x="52"
            y="22"
            width="116"
            height="96"
            rx="8"
            fill="var(--cover-bg)"
            stroke="var(--cover-line)"
            vectorEffect="non-scaling-stroke"
         />
         {[44, 58, 72].map((y, i) => (
            <line
               key={y}
               x1="68"
               x2={68 + [70, 84, 52][i]}
               y1={y}
               y2={y}
               stroke="var(--cover-faint)"
               {...s}
            />
         ))}
         {/* lens */}
         <circle
            cx="150"
            cy="96"
            r="20"
            fill="var(--cover-bg)"
            stroke="var(--signal)"
            vectorEffect="non-scaling-stroke"
         />
         <line
            x1="164"
            y1="110"
            x2="182"
            y2="128"
            stroke="var(--signal)"
            strokeLinecap="round"
            {...s}
         />
         <line
            x1="140"
            x2="160"
            y1="96"
            y2="96"
            stroke="var(--cover-faint)"
            {...s}
         />
      </svg>
   );
}

export default function EmptyState({
   title,
   description,
   action,
   className,
}: {
   title: string;
   description?: ReactNode;
   action?: ReactNode;
   className?: string;
}) {
   return (
      <div
         className={cn(
            "flex flex-col items-center rounded-xl border border-dashed border-hairline-strong px-6 py-14 text-center",
            className
         )}>
         <EmptyArt />
         <p className="mt-6 text-[17px] font-semibold tracking-[-0.02em] text-fg">{title}</p>
         {description && (
            <p className="mt-2 max-w-sm text-[14.5px] leading-[1.6] text-fg-muted">{description}</p>
         )}
         {action && <div className="mt-6">{action}</div>}
      </div>
   );
}
