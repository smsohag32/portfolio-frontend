import { cn } from "@/lib/utils";

/** Neutral browser-window wireframe for projects without a screenshot. */
export default function ProjectPlaceholder({ className }: { className?: string }) {
   const s = { vectorEffect: "non-scaling-stroke" as const, fill: "none" };
   return (
      <svg
         viewBox="0 0 640 400"
         preserveAspectRatio="xMidYMid slice"
         aria-hidden="true"
         className={cn("block", className)}>
         <rect
            width="640"
            height="400"
            fill="var(--cover-bg)"
         />
         <rect
            x="80"
            y="60"
            width="480"
            height="300"
            rx="10"
            stroke="var(--cover-line)"
            {...s}
         />
         <line
            x1="80"
            x2="560"
            y1="92"
            y2="92"
            stroke="var(--cover-faint)"
            {...s}
         />
         {[100, 114, 128].map((cx) => (
            <circle
               key={cx}
               cx={cx}
               cy="76"
               r="3.5"
               stroke="var(--cover-faint)"
               {...s}
            />
         ))}
         <rect
            x="108"
            y="120"
            width="200"
            height="120"
            rx="6"
            stroke="var(--signal)"
            {...s}
         />
         {[132, 156, 180, 204].map((y, i) => (
            <line
               key={y}
               x1="336"
               x2={336 + [180, 140, 160, 96][i]}
               y1={y}
               y2={y}
               stroke="var(--cover-faint)"
               {...s}
            />
         ))}
         {[272, 296, 320].map((y) => (
            <line
               key={y}
               x1="108"
               x2="532"
               y1={y}
               y2={y}
               stroke="var(--cover-faint)"
               strokeDasharray="4 5"
               {...s}
            />
         ))}
      </svg>
   );
}
