"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Regex, Replace, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface RegexPreset {
   label: string;
   pattern: string;
   flags: string;
   sample: string;
   replacement?: string;
}

const REGEX_PRESETS: RegexPreset[] = [
   {
      label: "Email",
      pattern: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})",
      flags: "g",
      sample:
         "Contact Sohag Sheik at sohagsheik32@gmail.com or reach engineering@sohagsheik.com for architecture reviews.",
      replacement: "$1 [at] $2",
   },
   {
      label: "BD Phone",
      pattern: "(?:\\+?88)?(01[3-9]\\d{8})",
      flags: "g",
      sample: "Primary: +8801540042699, Office: 01711000000, Invalid: 01234567890.",
      replacement: "+88-$1",
   },
   {
      label: "URL",
      pattern: "(https?):\\/\\/([\\w.-]+)(\\/[\\w./?%&=-]*)?",
      flags: "g",
      sample: "Portfolio: https://sohagsheik.com/portfolio and Docs: http://localhost:3000/playground?tab=regex",
      replacement: "[$2]($&)",
   },
   {
      label: "SemVer",
      pattern: "\\bv?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([\\w.]+))?\\b",
      flags: "g",
      sample: "Released v2.4.0-beta.1 after migrating from 1.18.4 and 2.0.0.",
      replacement: "v$1.$2.$3",
   },
   {
      label: "ISO Date",
      pattern: "(\\d{4})-(\\d{2})-(\\d{2})",
      flags: "g",
      sample: "Scheduled deployments on 2026-12-14 and 2027-01-05.",
      replacement: "$3/$2/$1",
   },
   {
      label: "Hex Color",
      pattern: "#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b",
      flags: "g",
      sample: "Tokens: --signal: #2557c5; --canvas: #fafafa; --dark: #0a0a0b;",
      replacement: "hex($1)",
   },
];

const AVAILABLE_FLAGS = [
   { flag: "g", title: "Global — find all matches" },
   { flag: "i", title: "Case-insensitive" },
   { flag: "m", title: "Multiline (^ and $ match line breaks)" },
   { flag: "s", title: "DotAll (. matches newlines)" },
   { flag: "u", title: "Unicode mode" },
];

interface MatchDetail {
   full: string;
   index: number;
   groups: string[];
}

export default function RegexLab() {
   const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
   const [flags, setFlags] = useState(REGEX_PRESETS[0].flags);
   const [sampleText, setSampleText] = useState(REGEX_PRESETS[0].sample);
   const [replacement, setReplacement] = useState(REGEX_PRESETS[0].replacement ?? "");
   const [showReplace, setShowReplace] = useState(false);
   const [copied, setCopied] = useState(false);

   const toggleFlag = (f: string) => {
      setFlags((prev) => (prev.includes(f) ? prev.replace(f, "") : `${prev}${f}`));
   };

   const result = useMemo(() => {
      if (!pattern) {
         return {
            ok: true as const,
            matches: [] as MatchDetail[],
            segments: [{ text: sampleText, hit: false, matchIdx: -1 }],
            replaced: sampleText,
         };
      }

      try {
         const safeFlags = flags.includes("g") ? flags : `${flags}g`;
         const re = new RegExp(pattern, safeFlags);
         const matches: MatchDetail[] = [];
         const segments: { text: string; hit: boolean; matchIdx: number }[] = [];
         let last = 0;
         let m: RegExpExecArray | null;
         let guard = 0;

         while ((m = re.exec(sampleText)) !== null && guard < 250) {
            guard++;
            if (m.index > last) {
               segments.push({ text: sampleText.slice(last, m.index), hit: false, matchIdx: -1 });
            }
            const idx = matches.length;
            segments.push({ text: m[0], hit: true, matchIdx: idx });
            matches.push({
               full: m[0],
               index: m.index,
               groups: m.slice(1).map((g) => g ?? ""),
            });
            last = m.index + m[0].length;
            if (m[0].length === 0) re.lastIndex++;
            if (!flags.includes("g")) break;
         }

         if (last < sampleText.length) {
            segments.push({ text: sampleText.slice(last), hit: false, matchIdx: -1 });
         }

         const replaceRe = new RegExp(pattern, flags);
         const replaced = sampleText.replace(replaceRe, replacement);

         return { ok: true as const, matches, segments, replaced };
      } catch (err) {
         return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Invalid regular expression",
         };
      }
   }, [pattern, flags, sampleText, replacement]);

   const copyPattern = async () => {
      await navigator.clipboard.writeText(`/${pattern}/${flags}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
   };

   return (
      <div className="space-y-5">
         {/* Presets Toolbar */}
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
               <span className="meta mr-1 inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-signal" />
                  Presets:
               </span>
               {REGEX_PRESETS.map((p) => (
                  <button
                     key={p.label}
                     type="button"
                     onClick={() => {
                        setPattern(p.pattern);
                        setFlags(p.flags);
                        setSampleText(p.sample);
                        setReplacement(p.replacement ?? "");
                     }}
                     className="rounded-lg border border-hairline bg-surface px-2.5 py-1 text-[12px] font-medium text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                     {p.label}
                  </button>
               ))}
            </div>

            <div className="flex items-center gap-2">
               <button
                  type="button"
                  onClick={() => setShowReplace((v) => !v)}
                  className={cn(
                     "meta inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 transition-colors",
                     showReplace
                        ? "border-signal/40 bg-signal-soft text-signal"
                        : "border-hairline bg-surface hover:border-hairline-strong hover:text-fg"
                  )}>
                  <Replace className="h-3.5 w-3.5" />
                  Replace Mode
               </button>

               <button
                  type="button"
                  onClick={copyPattern}
                  className="meta inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 transition-colors hover:border-hairline-strong hover:text-fg">
                  {copied ? (
                     <>
                        <Check className="h-3 w-3 text-signal" />
                        Copied
                     </>
                  ) : (
                     <>
                        <Copy className="h-3 w-3" />
                        Copy Regex
                     </>
                  )}
               </button>
            </div>
         </div>

         {/* Pattern & Flags Bar */}
         <div className="panel p-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
               <div className="flex flex-1 items-center rounded-lg border border-hairline bg-surface-2/40 px-3 focus-within:border-signal">
                  <span className="select-none font-mono text-[15px] text-fg-subtle">/</span>
                  <Input
                     value={pattern}
                     onChange={(e) => setPattern(e.target.value)}
                     placeholder="Enter regular expression pattern…"
                     spellCheck={false}
                     className="h-9 border-0 bg-transparent px-1.5 font-mono text-[13.5px] shadow-none focus:ring-0 focus:ring-offset-0 dark:border-0 dark:bg-transparent dark:text-fg dark:focus:ring-0"
                  />
                  <span className="select-none font-mono text-[15px] text-fg-subtle">/{flags}</span>
               </div>

               <div className="flex items-center gap-1" role="group" aria-label="Regex flags">
                  {AVAILABLE_FLAGS.map((item) => {
                     const active = flags.includes(item.flag);
                     return (
                        <button
                           key={item.flag}
                           type="button"
                           title={item.title}
                           onClick={() => toggleFlag(item.flag)}
                           className={cn(
                              "h-9 w-9 rounded-lg border font-mono text-[12.5px] font-semibold transition-colors",
                              active
                                 ? "border-signal/40 bg-signal-soft text-signal"
                                 : "border-hairline bg-surface text-fg-muted hover:border-hairline-strong hover:text-fg"
                           )}>
                           {item.flag}
                        </button>
                     );
                  })}
               </div>
            </div>

            {!result.ok && (
               <p className="mt-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 font-mono text-[12px] text-destructive">
                  {result.error}
               </p>
            )}
         </div>

         {/* Split Workspace */}
         <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Test String & Optional Replace */}
            <section className="panel flex flex-col overflow-hidden lg:col-span-6">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <div className="flex items-center gap-2">
                     <Regex className="h-3.5 w-3.5 text-signal" />
                     <h2 className="kicker">Test String</h2>
                  </div>
                  <span className="meta tabular-nums">{sampleText.length} chars</span>
               </div>

               <div className="flex flex-1 flex-col gap-4 p-4">
                  <Textarea
                     value={sampleText}
                     onChange={(e) => setSampleText(e.target.value)}
                     spellCheck={false}
                     placeholder="Type or paste sample text to test against…"
                     className="min-h-[200px] flex-1 resize-none border-hairline bg-canvas font-mono text-[13px] leading-relaxed shadow-none focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-canvas dark:text-fg dark:focus:border-signal dark:focus:ring-0"
                  />

                  {showReplace && (
                     <div className="space-y-2 border-t border-hairline pt-3.5">
                        <div className="flex items-center justify-between">
                           <span className="kicker">Substitution ($1, $2, $&amp;)</span>
                        </div>
                        <Input
                           value={replacement}
                           onChange={(e) => setReplacement(e.target.value)}
                           placeholder="Replacement template (e.g. $1 [at] $2)"
                           className="h-9 border-hairline bg-canvas font-mono text-[12.5px] shadow-none focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-canvas dark:text-fg dark:focus:border-signal dark:focus:ring-0"
                        />
                        {result.ok && (
                           <div className="rounded-lg border border-hairline bg-[var(--code-bg)] p-3 font-mono text-[12.5px] leading-relaxed text-fg whitespace-pre-wrap">
                              {result.replaced}
                           </div>
                        )}
                     </div>
                  )}
               </div>
            </section>

            {/* Right: Live Highlight & Capture Groups */}
            <section className="panel flex flex-col overflow-hidden lg:col-span-6">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <h2 className="kicker">Live Highlights &amp; Groups</h2>
                  {result.ok && (
                     <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-signal tabular-nums">
                        {result.matches.length} match{result.matches.length === 1 ? "" : "es"}
                     </span>
                  )}
               </div>

               <div className="flex-1 space-y-4 p-4">
                  {/* Highlighted text */}
                  <div className="min-h-[120px] rounded-xl border border-hairline bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-relaxed text-fg whitespace-pre-wrap break-words">
                     {result.ok ? (
                        result.segments.map((seg, i) =>
                           seg.hit ? (
                              <mark
                                 key={i}
                                 className="rounded bg-signal-soft px-1 py-0.5 text-signal ring-1 ring-signal/35">
                                 {seg.text || "∅"}
                              </mark>
                           ) : (
                              <span key={i}>{seg.text}</span>
                           )
                        )
                     ) : (
                        <span className="text-fg-subtle">Fix regex syntax to preview live matches.</span>
                     )}
                  </div>

                  {/* Match & Capture Groups Inspector */}
                  {result.ok && (
                     <div>
                        <p className="meta mb-2">MATCHES &amp; CAPTURE GROUPS</p>
                        {result.matches.length === 0 ? (
                           <p className="rounded-lg border border-dashed border-hairline p-4 text-center text-[12.5px] text-fg-muted">
                              No matches found for this pattern.
                           </p>
                        ) : (
                           <div className="max-h-[240px] space-y-2 overflow-auto pr-1">
                              {result.matches.map((m, i) => (
                                 <div
                                    key={i}
                                    className="rounded-lg border border-hairline bg-surface-2/40 px-3.5 py-2.5 font-mono text-[12px]">
                                    <div className="flex items-center justify-between gap-2">
                                       <span className="font-semibold text-fg">
                                          <span className="mr-2 text-signal">#{i + 1}</span>
                                          {m.full}
                                       </span>
                                       <span className="meta text-[11px] tabular-nums">
                                          index {m.index} · len {m.full.length}
                                       </span>
                                    </div>
                                    {m.groups.length > 0 && (
                                       <div className="mt-2 flex flex-wrap gap-1.5 border-t border-hairline pt-2">
                                          {m.groups.map((g, gi) => (
                                             <span
                                                key={gi}
                                                className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface px-2 py-0.5 text-[11px]">
                                                <span className="text-fg-subtle">${gi + 1}:</span>
                                                <span className="text-[var(--code-string)]">{g || "(empty)"}</span>
                                             </span>
                                          ))}
                                       </div>
                                    )}
                                 </div>
                              ))}
                           </div>
                        )}
                     </div>
                  )}
               </div>
            </section>
         </div>
      </div>
   );
}
