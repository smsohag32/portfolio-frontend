import type { SVGProps } from "react";
import { cn } from "@/lib/utils";
import type { VectorCoverId } from "@/lib/blog/types";

/*
 * Technical line-art covers on a 1600×900 (16:9) artboard.
 * Colours come from CSS variables (--cover-*, --signal, --fg*) so every cover
 * follows light/dark mode. Strokes are non-scaling: 1px at any render size.
 */

const W = 1600;
const H = 900;

const line = {
   stroke: "var(--cover-line)",
   strokeWidth: 1.25,
   vectorEffect: "non-scaling-stroke",
} as const satisfies SVGProps<SVGElement>;
const faint = { ...line, stroke: "var(--cover-faint)", strokeWidth: 1 } as const;
const accent = { ...line, stroke: "var(--signal)", strokeWidth: 1.75 } as const;
const dashed = { strokeDasharray: "6 6" } as const;
const mono = {
   fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
   fontSize: 19,
   fill: "var(--fg-subtle)",
   letterSpacing: "0.02em",
} as const;

export const COVER_LABELS: Record<VectorCoverId, string> = {
   "dashboard-grid": "Dashboard grid",
   "perf-waterfall": "Performance waterfall",
   "cache-graph": "Query cache graph",
   "motion-curve": "Motion curve",
   "socket-flow": "Socket sequence",
   blueprint: "Blueprint",
   layers: "Layers",
};

export function VectorCover({
   id,
   className,
   title,
}: {
   id?: VectorCoverId | string;
   className?: string;
   title?: string;
}) {
   const Art = ART[(id as VectorCoverId) ?? "blueprint"] ?? Blueprint;
   return (
      <svg
         viewBox={`0 0 ${W} ${H}`}
         preserveAspectRatio="xMidYMid slice"
         role="img"
         aria-label={title ?? COVER_LABELS[(id as VectorCoverId) ?? "blueprint"] ?? "Illustration"}
         className={cn("block h-full w-full select-none", className)}>
         <rect
            width={W}
            height={H}
            fill="var(--cover-bg)"
         />
         <Grid />
         <g fill="none">
            <Art />
         </g>
      </svg>
   );
}

function Grid({ step = 80 }: { step?: number }) {
   const xs = Array.from({ length: Math.floor(W / step) - 1 }, (_, i) => (i + 1) * step);
   const ys = Array.from({ length: Math.floor(H / step) }, (_, i) => (i + 1) * step - 30);
   return (
      <g
         stroke="var(--cover-grid)"
         strokeWidth={1}
         vectorEffect="non-scaling-stroke">
         {xs.map((x) => (
            <line
               key={`x${x}`}
               x1={x}
               x2={x}
               y1={0}
               y2={H}
               vectorEffect="non-scaling-stroke"
            />
         ))}
         {ys.map((y) => (
            <line
               key={`y${y}`}
               y1={y}
               y2={y}
               x1={0}
               x2={W}
               vectorEffect="non-scaling-stroke"
            />
         ))}
      </g>
   );
}

function Arrow({
   x1,
   x2,
   y,
   label,
   style = line,
   labelFill,
   dash,
}: {
   x1: number;
   x2: number;
   y: number;
   label?: string;
   style?: typeof line | typeof faint | typeof accent;
   labelFill?: string;
   dash?: boolean;
}) {
   const dir = Math.sign(x2 - x1);
   const head = `M${x2 - dir * 12} ${y - 6} L${x2} ${y} L${x2 - dir * 12} ${y + 6}`;
   return (
      <g>
         <line
            x1={x1}
            x2={x2}
            y1={y}
            y2={y}
            {...style}
            {...(dash ? dashed : {})}
         />
         <path
            d={head}
            {...style}
         />
         {label && (
            <text
               x={(x1 + x2) / 2}
               y={y - 12}
               textAnchor="middle"
               {...mono}
               fill={labelFill ?? mono.fill}>
               {label}
            </text>
         )}
      </g>
   );
}

/* 1 · Fintech dashboard wireframe ------------------------------------- */
function DashboardGrid() {
   const tiles = [
      { x: 410, label: "PTP KEPT", value: "82.4%", spark: [70, 64, 72, 60, 66, 52, 48] },
      { x: 655, label: "RECOVERED", value: "1.92M", spark: [80, 74, 76, 62, 58, 50, 44] },
      { x: 900, label: "AT RISK", value: "317", spark: [50, 58, 54, 66, 60, 70, 74] },
      { x: 1145, label: "QUEUE", value: "4,208", spark: [60, 62, 58, 64, 56, 60, 58] },
   ];
   const series = [520, 500, 512, 470, 482, 450, 458, 430, 440, 412, 420, 396];
   const bars = [90, 130, 70, 160, 120, 180, 100, 140];
   return (
      <g>
         <rect
            x={200}
            y={130}
            width={1200}
            height={640}
            rx={14}
            fill="var(--cover-bg)"
            {...line}
         />
         <line
            x1={200}
            x2={1400}
            y1={178}
            y2={178}
            {...faint}
         />
         {[228, 250, 272].map((cx) => (
            <circle
               key={cx}
               cx={cx}
               cy={154}
               r={5}
               {...faint}
            />
         ))}
         <text
            x={800}
            y={161}
            textAnchor="middle"
            {...mono}>
            loan-recovery / overview
         </text>

         {/* sidebar */}
         <line
            x1={380}
            x2={380}
            y1={178}
            y2={770}
            {...faint}
         />
         <rect
            x={214}
            y={244}
            width={150}
            height={32}
            rx={6}
            fill="var(--signal-soft)"
         />
         {[100, 120, 84, 110, 92, 70].map((w, i) => (
            <line
               key={i}
               x1={230}
               x2={230 + w}
               y1={220 + i * 40}
               y2={220 + i * 40}
               {...(i === 1 ? accent : faint)}
            />
         ))}

         {/* KPI tiles */}
         {tiles.map((t) => (
            <g key={t.label}>
               <rect
                  x={t.x}
                  y={210}
                  width={225}
                  height={110}
                  rx={8}
                  {...line}
               />
               <text
                  x={t.x + 18}
                  y={244}
                  {...mono}
                  fontSize={16}>
                  {t.label}
               </text>
               <text
                  x={t.x + 18}
                  y={294}
                  {...mono}
                  fontSize={34}
                  fill="var(--fg)"
                  letterSpacing="-0.02em">
                  {t.value}
               </text>
               <polyline
                  points={t.spark.map((v, i) => `${t.x + 140 + i * 11},${200 + v}`).join(" ")}
                  {...faint}
               />
            </g>
         ))}

         {/* line chart */}
         <rect
            x={410}
            y={345}
            width={600}
            height={250}
            rx={8}
            {...line}
         />
         <text
            x={430}
            y={378}
            {...mono}
            fontSize={16}>
            COLLECTIONS · 30D
         </text>
         {[410, 455, 500, 545].map((y) => (
            <line
               key={y}
               x1={430}
               x2={990}
               y1={y}
               y2={y}
               {...faint}
               {...dashed}
            />
         ))}
         <polyline
            points={series.slice(0, 10).map((v, i) => `${430 + i * 50},${v + 40}`).join(" ")}
            {...line}
         />
         <polyline
            points={series.slice(9).map((v, i) => `${430 + (i + 9) * 50},${v + 40}`).join(" ")}
            {...accent}
         />
         <circle
            cx={430 + 11 * 50}
            cy={series[11] + 40}
            r={6}
            fill="var(--signal)"
         />

         {/* bar chart */}
         <rect
            x={1030}
            y={345}
            width={340}
            height={250}
            rx={8}
            {...line}
         />
         {bars.map((h, i) => (
            <rect
               key={i}
               x={1056 + i * 38}
               y={570 - h}
               width={22}
               height={h}
               rx={3}
               fill={i === 5 ? "var(--signal-soft)" : "var(--cover-fill)"}
               {...(i === 5 ? accent : faint)}
            />
         ))}

         {/* table */}
         <rect
            x={410}
            y={615}
            width={960}
            height={135}
            rx={8}
            {...line}
         />
         <rect
            x={411}
            y={684}
            width={958}
            height={32}
            fill="var(--signal-soft)"
         />
         {["ACCOUNT", "DPD", "BALANCE", "STATUS"].map((h, i) => (
            <text
               key={h}
               x={[430, 720, 900, 1150][i]}
               y={641}
               {...mono}
               fontSize={15}>
               {h}
            </text>
         ))}
         {[651, 684, 716].map((y) => (
            <line
               key={y}
               x1={410}
               x2={1370}
               y1={y}
               y2={y}
               {...faint}
            />
         ))}
         {[667, 700, 733].map((y, r) =>
            [
               [430, 150],
               [720, 40],
               [900, 110],
               [1150, 70],
            ].map(([x, w], c) => (
               <line
                  key={`${r}-${c}`}
                  x1={x}
                  x2={x + w - (r * 13 + c * 7) % 30}
                  y1={y}
                  y2={y}
                  {...(r === 1 && c === 3 ? accent : faint)}
               />
            ))
         )}
      </g>
   );
}

/* 2 · Network waterfall + LCP marker ---------------------------------- */
function PerfWaterfall() {
   const x0 = 440;
   const rows = [
      { name: "document", start: 0, wait: 40, len: 120 },
      { name: "geist.woff2", start: 120, wait: 20, len: 90 },
      { name: "main.css", start: 120, wait: 30, len: 110 },
      { name: "hero.avif", start: 150, wait: 50, len: 260, lcp: true },
      { name: "app.js", start: 240, wait: 40, len: 200 },
      { name: "api/blogs", start: 300, wait: 120, len: 220 },
      { name: "chunk-ui.js", start: 440, wait: 30, len: 160 },
      { name: "analytics.js", start: 620, wait: 40, len: 140, late: true },
      { name: "og.png", start: 700, wait: 20, len: 90, late: true },
   ];
   return (
      <g>
         <line
            x1={x0}
            x2={x0 + 1000}
            y1={172}
            y2={172}
            {...line}
         />
         {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
               <line
                  x1={x0 + i * 125}
                  x2={x0 + i * 125}
                  y1={172}
                  y2={182}
                  {...line}
               />
               <text
                  x={x0 + i * 125}
                  y={152}
                  textAnchor="middle"
                  {...mono}
                  fontSize={16}>
                  {i * 250}ms
               </text>
            </g>
         ))}

         {rows.map((r, i) => {
            const y = 232 + i * 58;
            const style = r.lcp ? accent : r.late ? faint : line;
            return (
               <g key={r.name}>
                  <text
                     x={160}
                     y={y + 7}
                     {...mono}
                     fill={r.lcp ? "var(--signal)" : mono.fill}>
                     {r.name}
                  </text>
                  <line
                     x1={x0 + r.start}
                     x2={x0 + r.start + r.wait}
                     y1={y}
                     y2={y}
                     {...faint}
                     {...dashed}
                  />
                  <rect
                     x={x0 + r.start + r.wait}
                     y={y - 11}
                     width={r.len - r.wait}
                     height={22}
                     rx={4}
                     fill={r.lcp ? "var(--signal-soft)" : "var(--cover-fill)"}
                     {...style}
                  />
               </g>
            );
         })}

         <line
            x1={x0 + 410}
            x2={x0 + 410}
            y1={186}
            y2={760}
            {...accent}
            strokeDasharray="4 6"
         />
         <text
            x={x0 + 424}
            y={212}
            {...mono}
            fill="var(--signal)">
            LCP 1.02s
         </text>

         {/* filmstrip */}
         {Array.from({ length: 5 }, (_, i) => {
            const x = x0 + i * 130;
            return (
               <g key={i}>
                  <rect
                     x={x}
                     y={780}
                     width={110}
                     height={70}
                     rx={6}
                     {...(i < 4 ? faint : line)}
                  />
                  {i >= 1 && (
                     <line
                        x1={x + 12}
                        x2={x + 60}
                        y1={796}
                        y2={796}
                        {...line}
                     />
                  )}
                  {i >= 2 && (
                     <>
                        <line
                           x1={x + 12}
                           x2={x + 90}
                           y1={812}
                           y2={812}
                           {...faint}
                        />
                        <line
                           x1={x + 12}
                           x2={x + 74}
                           y1={824}
                           y2={824}
                           {...faint}
                        />
                     </>
                  )}
                  {i >= 3 && (
                     <rect
                        x={x + 66}
                        y={804}
                        width={32}
                        height={36}
                        rx={3}
                        fill="var(--signal-soft)"
                        {...accent}
                     />
                  )}
               </g>
            );
         })}
         <text
            x={1440}
            y={824}
            textAnchor="end"
            {...mono}
            fill="var(--fg)">
            CLS 0.00
         </text>
      </g>
   );
}

/* 3 · Query cache graph ---------------------------------------------- */
function CacheGraph() {
   const nodes = [
      { x: 300, y: 270, w: 280, label: "['accounts']", state: "fresh" },
      { x: 760, y: 190, w: 320, label: "['accounts', 42]", state: "fetching", hot: true },
      { x: 760, y: 410, w: 420, label: "['txns', { page: 1 }]", state: "stale", hot: true },
      { x: 300, y: 500, w: 220, label: "['me']", state: "fresh" },
   ];
   return (
      <g>
         {/* structural links */}
         <path
            d="M580 302 C 670 302, 670 222, 760 222"
            {...faint}
         />
         <path
            d="M580 302 C 670 302, 670 442, 760 442"
            {...faint}
         />
         {/* invalidation edges from mutation */}
         <path
            d="M1250 330 C 1180 330, 1160 222, 1080 222"
            {...accent}
            {...dashed}
         />
         <path
            d="M1250 360 C 1210 360, 1240 442, 1180 442"
            {...accent}
            {...dashed}
         />
         <path
            d="M1092 216 L1080 222 L1092 228"
            {...accent}
         />
         <path
            d="M1192 436 L1180 442 L1192 448"
            {...accent}
         />

         {nodes.map((n) => (
            <g key={n.label}>
               <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={64}
                  rx={10}
                  fill="var(--cover-bg)"
                  {...(n.hot ? line : faint)}
               />
               <text
                  x={n.x + 22}
                  y={n.y + 39}
                  {...mono}
                  fill="var(--fg)">
                  {n.label}
               </text>
               <circle
                  cx={n.x + n.w - 70}
                  cy={n.y + 85}
                  r={4}
                  fill={n.state === "fetching" ? "var(--signal)" : "var(--fg-subtle)"}
               />
               <text
                  x={n.x + n.w - 60}
                  y={n.y + 91}
                  {...mono}
                  fontSize={16}
                  fill={n.state === "fetching" ? "var(--signal)" : mono.fill}>
                  {n.state}
               </text>
            </g>
         ))}

         <rect
            x={1250}
            y={300}
            width={200}
            height={90}
            rx={10}
            fill="var(--cover-bg)"
            {...line}
            {...dashed}
         />
         <text
            x={1350}
            y={338}
            textAnchor="middle"
            {...mono}
            fill="var(--fg)">
            mutation
         </text>
         <text
            x={1350}
            y={366}
            textAnchor="middle"
            {...mono}
            fontSize={16}>
            transfer()
         </text>

         {/* lifetimes */}
         <line
            x1={300}
            x2={1300}
            y1={720}
            y2={720}
            {...faint}
            {...dashed}
         />
         <line
            x1={300}
            x2={700}
            y1={720}
            y2={720}
            {...line}
         />
         {[300, 700, 1300].map((x) => (
            <line
               key={x}
               x1={x}
               x2={x}
               y1={710}
               y2={730}
               {...line}
            />
         ))}
         <circle
            cx={880}
            cy={720}
            r={6}
            fill="var(--signal)"
         />
         <text
            x={300}
            y={760}
            {...mono}>
            mount
         </text>
         <text
            x={500}
            y={700}
            textAnchor="middle"
            {...mono}>
            staleTime 30s
         </text>
         <text
            x={880}
            y={760}
            textAnchor="middle"
            {...mono}
            fill="var(--signal)">
            window focus → refetch
         </text>
         <text
            x={1300}
            y={760}
            textAnchor="end"
            {...mono}>
            gcTime 5m
         </text>
      </g>
   );
}

/* 4 · Easing curve + compositor layers -------------------------------- */
function bezierPoint(t: number, p0: number[], p1: number[], p2: number[], p3: number[]) {
   const u = 1 - t;
   return [0, 1].map(
      (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]
   );
}

function MotionCurve() {
   const x = 240,
      y = 170,
      s = 560;
   const P0 = [x, y + s];
   const P3 = [x + s, y];
   const P1 = [x + 0.22 * s, y + s - 1 * s];
   const P2 = [x + 0.36 * s, y + s - 1 * s];
   const frames = Array.from({ length: 13 }, (_, i) => bezierPoint(i / 12, P0, P1, P2, P3));
   const diamond = (cx: number, cy: number, w = 180, h = 90) =>
      `M${cx - w} ${cy} L${cx} ${cy - h} L${cx + w} ${cy} L${cx} ${cy + h} Z`;

   return (
      <g>
         {[1, 2, 3].map((i) => (
            <g key={i}>
               <line
                  x1={x + (i * s) / 4}
                  x2={x + (i * s) / 4}
                  y1={y}
                  y2={y + s}
                  {...faint}
                  {...dashed}
               />
               <line
                  x1={x}
                  x2={x + s}
                  y1={y + (i * s) / 4}
                  y2={y + (i * s) / 4}
                  {...faint}
                  {...dashed}
               />
            </g>
         ))}
         <path
            d={`M${x} ${y} V${y + s} H${x + s}`}
            {...line}
         />
         <line
            x1={P0[0]}
            y1={P0[1]}
            x2={P1[0]}
            y2={P1[1]}
            {...faint}
         />
         <line
            x1={P3[0]}
            y1={P3[1]}
            x2={P2[0]}
            y2={P2[1]}
            {...faint}
         />
         <path
            d={`M${P0[0]} ${P0[1]} C${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]} ${P3[0]} ${P3[1]}`}
            {...accent}
            strokeWidth={2.25}
         />
         {[P1, P2].map((p, i) => (
            <circle
               key={i}
               cx={p[0]}
               cy={p[1]}
               r={8}
               fill="var(--cover-bg)"
               {...line}
            />
         ))}
         {frames.map(([fx, fy], i) => (
            <g key={i}>
               <circle
                  cx={fx}
                  cy={fy}
                  r={4}
                  fill="var(--fg-subtle)"
               />
               <line
                  x1={x - 18}
                  x2={x - 6}
                  y1={fy}
                  y2={fy}
                  {...faint}
               />
            </g>
         ))}
         <text
            x={x}
            y={y + s + 54}
            {...mono}
            fill="var(--fg)">
            cubic-bezier(0.22, 1, 0.36, 1)
         </text>
         <text
            x={x + s}
            y={y + s + 54}
            textAnchor="end"
            {...mono}>
            13 frames · 700ms
         </text>

         {/* compositor layers */}
         <path
            d={diamond(1190, 600)}
            fill="var(--cover-fill)"
            {...faint}
            {...dashed}
         />
         <path
            d={diamond(1190, 480)}
            fill="var(--cover-bg)"
            {...line}
         />
         <path
            d={diamond(1190, 372)}
            {...faint}
            {...dashed}
         />
         <path
            d={diamond(1190, 360)}
            fill="var(--signal-soft)"
            {...accent}
         />
         {[
            [360, "transform", true],
            [480, "opacity", false],
            [600, "paint (avoided)", false],
         ].map(([cy, label, hot]) => (
            <g key={label as string}>
               <line
                  x1={1370}
                  x2={1400}
                  y1={cy as number}
                  y2={cy as number}
                  {...faint}
               />
               <text
                  x={1410}
                  y={(cy as number) + 6}
                  {...mono}
                  fill={hot ? "var(--signal)" : mono.fill}>
                  {label as string}
               </text>
            </g>
         ))}
         <text
            x={1190}
            y={770}
            textAnchor="middle"
            {...mono}>
            GPU-composited layers
         </text>
      </g>
   );
}

/* 5 · Client / gateway / ledger sequence ----------------------------- */
function SocketFlow() {
   const c = 380,
      g = 800,
      l = 1220;
   return (
      <g>
         {[
            [c, "client"],
            [g, "ws-gateway"],
            [l, "ledger"],
         ].map(([x, label]) => (
            <g key={label as string}>
               <rect
                  x={(x as number) - 100}
                  y={120}
                  width={200}
                  height={56}
                  rx={10}
                  fill="var(--cover-bg)"
                  {...line}
               />
               <text
                  x={x as number}
                  y={155}
                  textAnchor="middle"
                  {...mono}
                  fill="var(--fg)">
                  {label as string}
               </text>
               <line
                  x1={x as number}
                  x2={x as number}
                  y1={176}
                  y2={830}
                  {...faint}
                  {...dashed}
               />
            </g>
         ))}

         <Arrow
            x1={c}
            x2={g}
            y={240}
            label="GET /accounts/42"
         />
         <Arrow
            x1={g}
            x2={c}
            y={296}
            label="200 · snapshot @ seq 41"
            style={faint}
            dash
         />
         <Arrow
            x1={c}
            x2={g}
            y={360}
            label="subscribe(acct:42, after: 41)"
         />
         <Arrow
            x1={l}
            x2={g}
            y={410}
            label="txn.posted · seq 42"
         />
         <Arrow
            x1={g}
            x2={c}
            y={456}
            label="seq 42"
            style={accent}
            labelFill="var(--signal)"
         />

         {/* connection drop */}
         <path
            d={`M${c - 14} 506 L${c + 14} 534 M${c + 14} 506 L${c - 14} 534`}
            {...line}
         />
         <text
            x={c + 34}
            y={527}
            {...mono}>
            close 1006
         </text>
         {[
            [584, "retry 1s"],
            [628, "retry 2s"],
            [684, "retry 4s ± jitter"],
         ].map(([y, label]) => (
            <g key={label as string}>
               <circle
                  cx={c}
                  cy={y as number}
                  r={5}
                  fill="var(--cover-bg)"
                  {...line}
               />
               <text
                  x={c - 24}
                  y={(y as number) + 6}
                  textAnchor="end"
                  {...mono}>
                  {label as string}
               </text>
            </g>
         ))}
         <Arrow
            x1={c}
            x2={g}
            y={748}
            label="resume(after: 42)"
            style={accent}
            labelFill="var(--signal)"
         />
         <Arrow
            x1={g}
            x2={c}
            y={804}
            label="replay seq 43–45"
         />
      </g>
   );
}

/* 6 · Blueprint geometry (generic) ------------------------------------ */
function Blueprint() {
   const cx = 800,
      cy = 430;
   return (
      <g>
         {[110, 210, 310].map((r, i) => (
            <circle
               key={r}
               cx={cx}
               cy={cy}
               r={r}
               {...(i === 1 ? line : faint)}
            />
         ))}
         <line
            x1={cx - 420}
            x2={cx + 420}
            y1={cy}
            y2={cy}
            {...faint}
         />
         <line
            x1={cx}
            x2={cx}
            y1={cy - 360}
            y2={cy + 360}
            {...faint}
         />
         <rect
            x={cx - 148}
            y={cy - 148}
            width={296}
            height={296}
            transform={`rotate(45 ${cx} ${cy})`}
            {...accent}
         />
         <circle
            cx={cx}
            cy={cy}
            r={5}
            fill="var(--signal)"
         />
         {Array.from({ length: 61 }, (_, i) => {
            const x = 200 + i * 20;
            const long = i % 5 === 0;
            return (
               <line
                  key={i}
                  x1={x}
                  x2={x}
                  y1={820}
                  y2={long ? 796 : 808}
                  {...(long ? line : faint)}
               />
            );
         })}
         <text
            x={cx + 222}
            y={cy - 12}
            {...mono}>
            r 210
         </text>
         <text
            x={200}
            y={780}
            {...mono}>
            0
         </text>
         <text
            x={1400}
            y={780}
            textAnchor="end"
            {...mono}>
            1200
         </text>
      </g>
   );
}

/* 7 · Stacked architecture planes ------------------------------------ */
function Layers() {
   const planes = ["ui", "state", "transport", "data"];
   return (
      <g>
         {planes
            .map((label, i) => ({ label, cy: 300 + i * 110, hot: i === 0 }))
            .reverse()
            .map(({ label, cy, hot }) => (
               <g key={label}>
                  <path
                     d={`M440 ${cy} L800 ${cy - 150} L1160 ${cy} L800 ${cy + 150} Z`}
                     fill={hot ? "var(--signal-soft)" : "var(--cover-bg)"}
                     {...(hot ? accent : line)}
                  />
                  <line
                     x1={1160}
                     x2={1250}
                     y1={cy}
                     y2={cy}
                     {...faint}
                  />
                  <text
                     x={1262}
                     y={cy + 6}
                     {...mono}
                     fill={hot ? "var(--signal)" : mono.fill}>
                     {label}
                  </text>
               </g>
            ))}
      </g>
   );
}

const ART: Record<VectorCoverId, () => JSX.Element> = {
   "dashboard-grid": DashboardGrid,
   "perf-waterfall": PerfWaterfall,
   "cache-graph": CacheGraph,
   "motion-curve": MotionCurve,
   "socket-flow": SocketFlow,
   blueprint: Blueprint,
   layers: Layers,
};
