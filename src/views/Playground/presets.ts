export type StudioTemplate = "react" | "vanilla-ts" | "vanilla" | "static";

export interface CodePreset {
   id: string;
   label: string;
   badge: string;
   description: string;
   template: StudioTemplate;
   entry: string;
   showPreview: boolean;
   showConsole: boolean;
   files: Record<string, string>;
}

export const CODE_PRESETS: CodePreset[] = [
   {
      id: "react-kpi",
      label: "React Fintech KPI",
      badge: "React",
      description: "Interactive real-time transaction KPI card with currency toggle and live simulation.",
      template: "react",
      entry: "/App.js",
      showPreview: true,
      showConsole: false,
      files: {
         "/App.js": `import { useState } from "react";

const METRICS = {
  USD: { symbol: "$", volume: 284920, settled: 98.4, alerts: 3 },
  BDT: { symbol: "৳", volume: 34190400, settled: 98.4, alerts: 3 },
};

export default function App() {
  const [currency, setCurrency] = useState("USD");
  const [bonus, setBonus] = useState(0);
  const m = METRICS[currency];
  const total = m.volume + bonus;

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, background: "#0b0c10", minHeight: "100vh", color: "#f4f4f5" }}>
      <div style={{ maxWidth: 420, margin: "0 auto", borderRadius: 16, border: "1px solid #27272a", background: "#111114", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, letterSpacing: 1.2, textTransform: "uppercase", color: "#a1a1aa" }}>
            Settlement Volume
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            {["USD", "BDT"].map((c) => (
              <button
                key={c}
                onClick={() => { setCurrency(c); setBonus(0); }}
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid " + (currency === c ? "#6ea6f7" : "#27272a"),
                  background: currency === c ? "rgba(110,166,247,0.14)" : "transparent",
                  color: currency === c ? "#6ea6f7" : "#a1a1aa",
                  fontSize: 12,
                  cursor: "pointer",
                }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
          {m.symbol}{total.toLocaleString()}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 20 }}>
          <div style={{ padding: 12, borderRadius: 10, background: "#18181b", border: "1px solid #27272a" }}>
            <div style={{ fontSize: 11, color: "#a1a1aa" }}>Success Rate</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#34d399", marginTop: 4 }}>{m.settled}%</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: "#18181b", border: "1px solid #27272a" }}>
            <div style={{ fontSize: 11, color: "#a1a1aa" }}>Risk Alerts</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#f59e0b", marginTop: 4 }}>{m.alerts} open</div>
          </div>
        </div>

        <button
          onClick={() => setBonus((b) => b + (currency === "USD" ? 1250 : 150000))}
          style={{
            marginTop: 20,
            width: "100%",
            padding: "10px 16px",
            borderRadius: 10,
            border: "none",
            background: "#f4f4f5",
            color: "#09090b",
            fontWeight: 600,
            cursor: "pointer",
          }}>
          + Simulate Incoming Settlement
        </button>
      </div>
    </div>
  );
}
`,
      },
   },
   {
      id: "ts-lru-cache",
      label: "TS LRU Cache",
      badge: "TypeScript",
      description: "O(1) bounded Least-Recently-Used cache implementation in strict TypeScript.",
      template: "vanilla-ts",
      entry: "/src/index.ts",
      showPreview: false,
      showConsole: true,
      files: {
         "/src/index.ts": `// O(1) Bounded LRU Cache — used for thumbnail & API response caching
class LRUCache<K, V> {
  private map = new Map<K, V>();

  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key)!;
    // Refresh recency
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) {
        console.log("Evicting oldest key:", oldest);
        this.map.delete(oldest);
      }
    }
    this.map.set(key, value);
  }

  keys(): K[] {
    return Array.from(this.map.keys());
  }
}

const cache = new LRUCache<string, string>(3);
cache.set("page:1", "PDF Blob #1");
cache.set("page:2", "PDF Blob #2");
cache.set("page:3", "PDF Blob #3");
console.log("Initial keys:", cache.keys());

cache.get("page:1"); // touch page:1 so page:2 becomes oldest
cache.set("page:4", "PDF Blob #4");
console.log("After touching page:1 & adding page:4:", cache.keys());
`,
      },
   },
   {
      id: "js-retry",
      label: "API Retry & Backoff",
      badge: "JavaScript",
      description: "Resilient fetch wrapper with exponential backoff and jitter for production APIs.",
      template: "vanilla",
      entry: "/index.js",
      showPreview: false,
      showConsole: true,
      files: {
         "/index.js": `// Exponential Backoff with Full Jitter
async function withRetry(fn, { retries = 3, baseMs = 150 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt === retries) throw err;
      const maxDelay = baseMs * 2 ** (attempt - 1);
      const jitter = Math.round(Math.random() * maxDelay);
      console.log(\`Attempt #\${attempt} failed (\${err.message}). Retrying in \${jitter}ms...\`);
      await new Promise((r) => setTimeout(r, jitter));
    }
  }
}

let calls = 0;
async function flakyLedgerApi(attempt) {
  calls++;
  if (attempt < 3) throw new Error("503 Gateway Timeout");
  return { status: 200, txId: "TX-90421", settled: true };
}

withRetry(flakyLedgerApi)
  .then((res) => console.log("Resolved after", calls, "calls:", res))
  .catch((err) => console.error("Final failure:", err.message));
`,
      },
   },
   {
      id: "html-css-card",
      label: "CSS Glass Card",
      badge: "HTML/CSS",
      description: "GPU-composited hover micro-interaction with pure HTML and modern CSS.",
      template: "static",
      entry: "/index.html",
      showPreview: true,
      showConsole: false,
      files: {
         "/index.html": `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: radial-gradient(circle at 30% 20%, #1d2642, #0a0a0c 70%);
        font-family: system-ui, -apple-system, sans-serif;
        color: #f4f4f5;
      }
      .card {
        width: 340px;
        padding: 28px;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.12);
        backdrop-filter: blur(16px);
        transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease;
      }
      .card:hover {
        transform: translateY(-6px);
        border-color: rgba(110, 166, 247, 0.55);
      }
      .badge {
        display: inline-block;
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #6ea6f7;
        margin-bottom: 12px;
      }
      h2 { font-size: 22px; margin-bottom: 8px; }
      p { font-size: 14px; line-height: 1.6; color: #a1a1aa; }
    </style>
  </head>
  <body>
    <article class="card">
      <span class="badge">GPU Composited</span>
      <h2>Zero-Jank Surface</h2>
      <p>Hover this card — only transform and border-color animate, keeping frame times locked at 60fps.</p>
    </article>
  </body>
</html>
`,
      },
   },
];
