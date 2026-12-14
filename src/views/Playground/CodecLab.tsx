"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy, Sparkles, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type CodecFormat = "base64" | "base64url" | "url";
type CodecDirection = "encode" | "decode";

function utf8ToBase64(str: string): string {
   const bytes = new TextEncoder().encode(str);
   let bin = "";
   bytes.forEach((b) => {
      bin += String.fromCharCode(b);
   });
   return btoa(bin);
}

function base64ToUtf8(b64: string): string {
   const bin = atob(b64);
   const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
   return new TextDecoder().decode(bytes);
}

function transform(input: string, format: CodecFormat, direction: CodecDirection) {
   if (!input) return { ok: true as const, output: "" };
   try {
      if (format === "base64") {
         return {
            ok: true as const,
            output: direction === "encode" ? utf8ToBase64(input) : base64ToUtf8(input.trim()),
         };
      }
      if (format === "base64url") {
         if (direction === "encode") {
            return {
               ok: true as const,
               output: utf8ToBase64(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
            };
         }
         const padded = input
            .trim()
            .replace(/-/g, "+")
            .replace(/_/g, "/")
            .padEnd(Math.ceil(input.trim().length / 4) * 4, "=");
         return { ok: true as const, output: base64ToUtf8(padded) };
      }
      return {
         ok: true as const,
         output: direction === "encode" ? encodeURIComponent(input) : decodeURIComponent(input),
      };
   } catch (err) {
      return {
         ok: false as const,
         error: err instanceof Error ? err.message : "Invalid input for selected codec.",
         output: "",
      };
   }
}

const SAMPLE_INPUT = '{"user":"sohag-sheik","role":"staff-engineer","redirect":"https://sohagsheik.com/playground?tab=api"}';

export default function CodecLab() {
   const [format, setFormat] = useState<CodecFormat>("base64");
   const [direction, setDirection] = useState<CodecDirection>("encode");
   const [input, setInput] = useState(SAMPLE_INPUT);
   const [copied, setCopied] = useState(false);

   const result = useMemo(() => transform(input, format, direction), [input, format, direction]);

   const handleSwap = () => {
      if (!result.ok) return;
      setInput(result.output);
      setDirection((d) => (d === "encode" ? "decode" : "encode"));
   };

   const handleCopy = async () => {
      if (!result.ok || !result.output) return;
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
   };

   return (
      <div className="space-y-5">
         {/* Mode Controls */}
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
               <div className="inline-flex rounded-lg border border-hairline bg-surface p-0.5">
                  {(
                     [
                        ["base64", "Base64 (UTF-8)"],
                        ["base64url", "Base64URL (JWT)"],
                        ["url", "URL Component"],
                     ] as const
                  ).map(([id, label]) => (
                     <button
                        key={id}
                        type="button"
                        onClick={() => setFormat(id)}
                        className={cn(
                           "rounded-md px-3 py-1.5 font-mono text-[12px] transition-colors",
                           format === id ? "bg-surface-2 font-medium text-fg" : "text-fg-muted hover:text-fg"
                        )}>
                        {label}
                     </button>
                  ))}
               </div>

               <div className="inline-flex rounded-lg border border-hairline bg-surface p-0.5">
                  {(["encode", "decode"] as const).map((dir) => (
                     <button
                        key={dir}
                        type="button"
                        onClick={() => setDirection(dir)}
                        className={cn(
                           "rounded-md px-3 py-1.5 font-mono text-[12px] capitalize transition-colors",
                           direction === dir ? "bg-signal-soft font-medium text-signal" : "text-fg-muted hover:text-fg"
                        )}>
                        {dir}
                     </button>
                  ))}
               </div>
            </div>

            <button
               type="button"
               disabled={!result.ok || !result.output}
               onClick={handleSwap}
               className="meta inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 transition-colors hover:border-hairline-strong hover:text-fg disabled:opacity-40">
               <ArrowLeftRight className="h-3.5 w-3.5" />
               Swap Input &amp; Output
            </button>
         </div>

         {/* Split Panels */}
         <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className="panel flex flex-col overflow-hidden">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <span className="kicker">{direction === "encode" ? "Plaintext Input" : "Encoded Input"}</span>
                  <div className="flex items-center gap-1.5">
                     <button
                        type="button"
                        onClick={() => {
                           setDirection("encode");
                           setInput(SAMPLE_INPUT);
                        }}
                        className="meta inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                        <Sparkles className="h-3 w-3" />
                        Sample
                     </button>
                     <button
                        type="button"
                        onClick={() => setInput("")}
                        className="meta inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                        <Trash2 className="h-3 w-3" />
                        Clear
                     </button>
                  </div>
               </div>

               <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  spellCheck={false}
                  placeholder={direction === "encode" ? "Enter text to encode…" : "Paste encoded string to decode…"}
                  className="min-h-[320px] flex-1 resize-none rounded-none border-0 bg-surface p-4 font-mono text-[13px] leading-relaxed text-fg shadow-none focus:ring-0 focus:ring-offset-0 dark:border-0 dark:bg-surface dark:text-fg dark:focus:ring-0"
               />
            </section>

            <section className="panel flex flex-col overflow-hidden">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <span className="kicker">{direction === "encode" ? "Encoded Output" : "Decoded Output"}</span>
                  <button
                     type="button"
                     disabled={!result.ok || !result.output}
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

               <div className="min-h-[320px] flex-1 overflow-auto bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-relaxed">
                  {result.ok ? (
                     <pre className="whitespace-pre-wrap break-all text-fg">
                        {result.output || <span className="text-fg-subtle">Output will appear here…</span>}
                     </pre>
                  ) : (
                     <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-[12px] text-destructive">
                        {result.error}
                     </p>
                  )}
               </div>
            </section>
         </div>
      </div>
   );
}
