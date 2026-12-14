"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const SAMPLE_JSON = `{
  "transactionId": "tx_98421a",
  "amountCents": 145000,
  "currency": "USD",
  "settled": true,
  "riskScore": 0.08,
  "createdAt": "2026-12-14T08:30:00Z",
  "customer": {
    "id": "usr_442",
    "name": "Sohag Sheik",
    "verified": true,
    "tier": "enterprise"
  },
  "tags": ["fintech", "settlement", "instant"]
}`;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function toPascal(key: string): string {
   return key
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
      .replace(/^[a-z]/, (c) => c.toUpperCase()) || "Root";
}

function generateTs(value: unknown, rootName = "ApiResponse"): string {
   const interfaces: string[] = [];

   function infer(val: unknown, name: string): string {
      if (val === null) return "null";
      if (Array.isArray(val)) {
         if (val.length === 0) return "unknown[]";
         const unique = Array.from(new Set(val.map((item) => infer(item, `${name}Item`))));
         return unique.length === 1 ? `${unique[0]}[]` : `(${unique.join(" | ")})[]`;
      }
      if (typeof val === "object") {
         const ifaceName = toPascal(name);
         const entries = Object.entries(val as Record<string, unknown>);
         const lines = entries.map(([k, v]) => {
            const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
            return `  ${safeKey}: ${infer(v, k)};`;
         });
         interfaces.push(`export interface ${ifaceName} {\n${lines.join("\n")}\n}`);
         return ifaceName;
      }
      return typeof val;
   }

   const rootType = infer(value, rootName);
   if (interfaces.length === 0) {
      return `export type ${rootName} = ${rootType};`;
   }
   return interfaces.join("\n\n");
}

function generateZod(value: unknown, rootName = "ApiResponseSchema"): string {
   function infer(val: unknown, indent = 0): string {
      const pad = "  ".repeat(indent);
      if (val === null) return "z.null()";
      if (typeof val === "string") {
         return ISO_DATE.test(val) ? "z.string().datetime()" : "z.string()";
      }
      if (typeof val === "number") {
         return Number.isInteger(val) ? "z.number().int()" : "z.number()";
      }
      if (typeof val === "boolean") return "z.boolean()";
      if (Array.isArray(val)) {
         if (val.length === 0) return "z.array(z.unknown())";
         return `z.array(${infer(val[0], indent)})`;
      }
      if (typeof val === "object") {
         const entries = Object.entries(val as Record<string, unknown>);
         const body = entries
            .map(([k, v]) => {
               const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
               return `${pad}  ${safeKey}: ${infer(v, indent + 1)},`;
            })
            .join("\n");
         return `z.object({\n${body}\n${pad}})`;
      }
      return "z.unknown()";
   }

   const typeName = rootName.replace(/Schema$/, "");
   return `import { z } from "zod";\n\nexport const ${rootName} = ${infer(value)};\n\nexport type ${typeName} = z.infer<typeof ${rootName}>;`;
}

export default function JsonSchemaLab() {
   const [raw, setRaw] = useState(SAMPLE_JSON);
   const [rootName, setRootName] = useState("ApiResponse");
   const [mode, setMode] = useState<"ts" | "zod" | "json">("ts");
   const [copied, setCopied] = useState(false);

   const result = useMemo(() => {
      try {
         const parsed = JSON.parse(raw);
         const cleanRoot = rootName.replace(/[^a-zA-Z0-9_$]/g, "") || "ApiResponse";
         const output =
            mode === "ts"
               ? generateTs(parsed, cleanRoot)
               : mode === "zod"
               ? generateZod(parsed, `${cleanRoot}Schema`)
               : JSON.stringify(parsed, null, 2);
         return { ok: true as const, output, parsed };
      } catch (err) {
         return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Invalid JSON",
            output: "",
         };
      }
   }, [raw, mode, rootName]);

   const handleFormat = () => {
      if (result.ok) setRaw(JSON.stringify(result.parsed, null, 2));
   };

   const handleMinify = () => {
      if (result.ok) setRaw(JSON.stringify(result.parsed));
   };

   const handleCopy = async () => {
      if (!result.ok) return;
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
   };

   return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
         {/* Input JSON */}
         <div className="panel flex flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2.5">
               <div className="flex items-center gap-2">
                  <span className="kicker">JSON input</span>
                  <span
                     className={`inline-block h-1.5 w-1.5 rounded-full ${
                        result.ok ? "bg-signal" : "bg-destructive"
                     }`}
                  />
               </div>
               <div className="flex items-center gap-1.5">
                  <button
                     type="button"
                     onClick={handleFormat}
                     className="meta rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                     Format
                  </button>
                  <button
                     type="button"
                     onClick={handleMinify}
                     className="meta rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                     Minify
                  </button>
                  <button
                     type="button"
                     onClick={() => setRaw(SAMPLE_JSON)}
                     className="meta inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                     <Sparkles className="h-3 w-3" />
                     Sample
                  </button>
                  <button
                     type="button"
                     onClick={() => setRaw("")}
                     className="meta inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                     <Trash2 className="h-3 w-3" />
                     Clear
                  </button>
               </div>
            </div>

            <Textarea
               value={raw}
               onChange={(e) => setRaw(e.target.value)}
               spellCheck={false}
               aria-label="JSON payload input"
               className="min-h-[420px] w-full flex-1 resize-none rounded-none border-0 bg-surface p-4 font-mono text-[13px] leading-relaxed text-fg shadow-none focus:ring-0 focus:ring-offset-0 dark:border-0 dark:bg-surface dark:text-fg dark:focus:ring-0"
            />

            {!result.ok && (
               <div className="border-t border-destructive/30 bg-destructive/10 px-4 py-2.5 font-mono text-[12px] text-destructive">
                  {result.error}
               </div>
            )}
         </div>

         {/* Generated Output */}
         <div className="panel flex flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2.5">
               <div className="flex items-center gap-1">
                  {(
                     [
                        ["ts", "TypeScript"],
                        ["zod", "Zod Schema"],
                        ["json", "Prettified"],
                     ] as const
                  ).map(([k, label]) => (
                     <button
                        key={k}
                        type="button"
                        onClick={() => setMode(k)}
                        className={`rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                           mode === k
                              ? "bg-surface-2 text-fg"
                              : "text-fg-muted hover:text-fg"
                        }`}>
                        {label}
                     </button>
                  ))}
               </div>

               <div className="flex items-center gap-2">
                  {mode !== "json" && (
                     <Input
                        value={rootName}
                        onChange={(e) => setRootName(e.target.value)}
                        aria-label="Root type name"
                        placeholder="ApiResponse"
                        className="h-7 w-28 border-hairline bg-surface-2/60 px-2 font-mono text-[11.5px] shadow-none focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-surface-2/60 dark:text-fg dark:focus:border-signal dark:focus:ring-0"
                     />
                  )}
                  <button
                     type="button"
                     disabled={!result.ok}
                     onClick={handleCopy}
                     className="meta inline-flex items-center gap-1.5 rounded-md border border-hairline px-2.5 py-1 transition-colors hover:border-hairline-strong hover:text-fg disabled:opacity-40">
                     {copied ? (
                        <>
                           <Check className="h-3 w-3 text-signal" />
                           Copied
                        </>
                     ) : (
                        <>
                           <Copy className="h-3 w-3" />
                           Copy
                        </>
                     )}
                  </button>
               </div>
            </div>

            <pre className="min-h-[420px] flex-1 overflow-auto bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-relaxed text-fg">
               {result.ok ? (
                  <code>{result.output}</code>
               ) : (
                  <span className="flex items-center gap-2 text-fg-subtle">
                     <Wand2 className="h-4 w-4" /> Fix JSON syntax on the left to generate types.
                  </span>
               )}
            </pre>
         </div>
      </div>
   );
}
