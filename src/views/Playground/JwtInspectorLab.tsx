"use client";

import { useMemo, useState } from "react";
import { Check, Clock, Copy, KeyRound, Lock, ShieldAlert, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const JWT_PRESETS = [
   {
      label: "Active Admin",
      token:
         "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfNDQyIiwibmFtZSI6IlNvaGFnIFNoZWlrIiwicm9sZSI6ImFkbWluIiwic2NvcGUiOiJmaW50ZWNoOnJlYWQgd3JpdGUiLCJpc3MiOiJhdXRoLnNvaGFnc2hlaWsuY29tIiwiaWF0IjoxNzk3MjAwMDAwLCJleHAiOjE4OTcyMDAwMDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
   },
   {
      label: "Expired Token",
      token:
         "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImtleS0yMDI0LTAxIn0.eyJzdWIiOiJzdnJfOTAxIiwibmFtZSI6IlBheW1lbnQgV29ya2VyIiwicm9sZSI6InNlcnZpY2UiLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTcwMDAwMzYwMH0.expired-signature-segment-demo",
   },
   {
      label: "OAuth Scoped",
      token:
         "eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbGllbnRfODgiLCJhdWQiOiJhcGkuc29oYWdzaGVpay5jb20iLCJzY29wZSI6InByb2plY3RzOnJlYWQgYmxvZ3M6d3JpdGUiLCJpYXQiOjE3OTcyMDAwMDB9.ecdsa-demo-signature-segment",
   },
];

const CLAIM_DESCRIPTIONS: Record<string, string> = {
   iss: "Issuer",
   sub: "Subject",
   aud: "Audience",
   exp: "Expiration Time",
   nbf: "Not Before",
   iat: "Issued At",
   jti: "JWT ID",
   role: "Role",
   scope: "OAuth Scopes",
   name: "Display Name",
   email: "Email Address",
};

function decodeBase64Url(segment: string): unknown {
   const padded = segment
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(segment.length / 4) * 4, "=");
   const json = decodeURIComponent(
      atob(padded)
         .split("")
         .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
         .join("")
   );
   return JSON.parse(json);
}

function formatClaimValue(key: string, val: unknown): string {
   if ((key === "exp" || key === "iat" || key === "nbf") && typeof val === "number") {
      return `${val} (${new Date(val * 1000).toUTCString()})`;
   }
   if (typeof val === "object" && val !== null) return JSON.stringify(val);
   return String(val);
}

export default function JwtInspectorLab() {
   const [token, setToken] = useState(JWT_PRESETS[0].token);
   const [copiedKey, setCopiedKey] = useState<string | null>(null);

   const parts = useMemo(() => token.trim().split("."), [token]);

   const decoded = useMemo(() => {
      if (!token.trim()) {
         return { ok: false as const, error: "Paste a JWT token on the left to inspect its header and claims." };
      }
      if (parts.length < 2) {
         return { ok: false as const, error: "JWT must contain at least header.payload segments separated by dots." };
      }
      try {
         const header = decodeBase64Url(parts[0]) as Record<string, unknown>;
         const payload = decodeBase64Url(parts[1]) as Record<string, unknown>;
         const signature = parts[2] ?? "";
         const exp = typeof payload.exp === "number" ? payload.exp * 1000 : null;
         const iat = typeof payload.iat === "number" ? payload.iat * 1000 : null;
         const expired = exp !== null ? Date.now() > exp : null;
         return { ok: true as const, header, payload, signature, exp, iat, expired };
      } catch {
         return { ok: false as const, error: "Unable to decode Base64URL JSON segments. Check token formatting." };
      }
   }, [token, parts]);

   const copyText = async (text: string, key: string) => {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
   };

   return (
      <div className="space-y-5">
         {/* Preset Toolbar */}
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
               <span className="meta mr-1 inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-signal" />
                  Samples:
               </span>
               {JWT_PRESETS.map((preset) => (
                  <button
                     key={preset.label}
                     type="button"
                     onClick={() => setToken(preset.token)}
                     className="rounded-lg border border-hairline bg-surface px-2.5 py-1 text-[12px] font-medium text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                     {preset.label}
                  </button>
               ))}
            </div>
            <span className="meta inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1">
               <Lock className="h-3 w-3 text-signal" />
               Decoded 100% locally in your browser
            </span>
         </div>

         {/* Main 2-Column Layout */}
         <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Encoded JWT Input & Color-Coded Segments */}
            <section className="panel flex flex-col overflow-hidden lg:col-span-5">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <div className="flex items-center gap-2">
                     <KeyRound className="h-3.5 w-3.5 text-signal" />
                     <h2 className="kicker">Encoded Token</h2>
                  </div>
                  <button
                     type="button"
                     onClick={() => setToken("")}
                     className="meta inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 transition-colors hover:border-hairline-strong hover:text-fg">
                     <Trash2 className="h-3 w-3" />
                     Clear
                  </button>
               </div>

               <div className="flex flex-1 flex-col gap-4 p-4">
                  <Textarea
                     value={token}
                     onChange={(e) => setToken(e.target.value)}
                     spellCheck={false}
                     placeholder="Paste any JWT (eyJhbGciOi...)"
                     className="min-h-[150px] resize-none border-hairline bg-canvas font-mono text-[12.5px] leading-relaxed break-all shadow-none focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-canvas dark:text-fg dark:focus:border-signal dark:focus:ring-0"
                  />

                  {/* Color-coded segment breakdown */}
                  {token.trim() && (
                     <div className="space-y-2.5 rounded-xl border border-hairline bg-[var(--code-bg)] p-3.5">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                           <span className="inline-flex items-center gap-1.5 text-signal">
                              <span className="h-2 w-2 rounded-full bg-signal" />
                              Header
                           </span>
                           <span className="inline-flex items-center gap-1.5 text-violet-500 dark:text-violet-400">
                              <span className="h-2 w-2 rounded-full bg-violet-500" />
                              Payload
                           </span>
                           <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Signature
                           </span>
                        </div>
                        <p className="break-all font-mono text-[12px] leading-relaxed">
                           <span className="text-signal">{parts[0] ?? ""}</span>
                           {parts.length > 1 && <span className="text-fg-subtle">.</span>}
                           <span className="text-violet-500 dark:text-violet-400">{parts[1] ?? ""}</span>
                           {parts.length > 2 && <span className="text-fg-subtle">.</span>}
                           <span className="text-emerald-600 dark:text-emerald-400">{parts[2] ?? ""}</span>
                        </p>
                     </div>
                  )}

                  {/* Quick summary badges */}
                  {decoded.ok && (
                     <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <div className="rounded-lg border border-hairline bg-surface-2/50 p-3">
                           <span className="meta block text-[11px]">Algorithm</span>
                           <span className="mt-0.5 block font-mono text-[14px] font-semibold text-fg">
                              {String(decoded.header.alg ?? "Unknown")}
                           </span>
                        </div>
                        <div className="rounded-lg border border-hairline bg-surface-2/50 p-3">
                           <span className="meta block text-[11px]">Token Type</span>
                           <span className="mt-0.5 block font-mono text-[14px] font-semibold text-fg">
                              {String(decoded.header.typ ?? "JWT")}
                           </span>
                        </div>
                     </div>
                  )}
               </div>
            </section>

            {/* Right: Decoded Header, Payload & Claims Breakdown */}
            <section className="panel flex flex-col overflow-hidden lg:col-span-7">
               <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <div className="flex items-center gap-2">
                     {decoded.ok && decoded.expired === true ? (
                        <ShieldAlert className="h-4 w-4 text-destructive" />
                     ) : (
                        <ShieldCheck className="h-4 w-4 text-signal" />
                     )}
                     <h2 className="kicker">Decoded Claims &amp; Structure</h2>
                  </div>

                  {decoded.ok && decoded.expired !== null && (
                     <span
                        className={cn(
                           "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                           decoded.expired
                              ? "border-destructive/30 bg-destructive/10 text-destructive"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        )}>
                        <Clock className="h-3 w-3" />
                        {decoded.expired ? "EXPIRED" : "ACTIVE"}
                     </span>
                  )}
               </div>

               <div className="flex-1 space-y-5 p-4">
                  {!decoded.ok ? (
                     <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 font-mono text-[12.5px] text-destructive">
                        {decoded.error}
                     </div>
                  ) : (
                     <>
                        {/* Header & Payload JSON side by side on wide screens */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                           <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                 <span className="meta text-signal">HEADER</span>
                                 <button
                                    type="button"
                                    onClick={() => copyText(JSON.stringify(decoded.header, null, 2), "header")}
                                    className="meta inline-flex items-center gap-1 hover:text-fg">
                                    {copiedKey === "header" ? (
                                       <Check className="h-3 w-3 text-signal" />
                                    ) : (
                                       <Copy className="h-3 w-3" />
                                    )}
                                    {copiedKey === "header" ? "Copied" : "Copy"}
                                 </button>
                              </div>
                              <pre className="max-h-[200px] overflow-auto rounded-lg border border-hairline bg-[var(--code-bg)] p-3 font-mono text-[12px] leading-relaxed text-fg">
                                 {JSON.stringify(decoded.header, null, 2)}
                              </pre>
                           </div>

                           <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                 <span className="meta text-violet-500 dark:text-violet-400">PAYLOAD</span>
                                 <button
                                    type="button"
                                    onClick={() => copyText(JSON.stringify(decoded.payload, null, 2), "payload")}
                                    className="meta inline-flex items-center gap-1 hover:text-fg">
                                    {copiedKey === "payload" ? (
                                       <Check className="h-3 w-3 text-signal" />
                                    ) : (
                                       <Copy className="h-3 w-3" />
                                    )}
                                    {copiedKey === "payload" ? "Copied" : "Copy"}
                                 </button>
                              </div>
                              <pre className="max-h-[200px] overflow-auto rounded-lg border border-hairline bg-[var(--code-bg)] p-3 font-mono text-[12px] leading-relaxed text-fg">
                                 {JSON.stringify(decoded.payload, null, 2)}
                              </pre>
                           </div>
                        </div>

                        {/* Human-Readable Claims Table */}
                        <div>
                           <p className="meta mb-2">CLAIMS BREAKDOWN</p>
                           <div className="overflow-hidden rounded-lg border border-hairline">
                              <div className="divide-y divide-hairline">
                                 {Object.entries(decoded.payload).map(([k, v]) => (
                                    <div
                                       key={k}
                                       className="grid grid-cols-1 gap-1 bg-surface px-3.5 py-2 font-mono text-[12px] sm:grid-cols-[150px_1fr]">
                                       <div className="flex items-center gap-2">
                                          <span className="font-semibold text-[var(--code-attr)]">{k}</span>
                                          {CLAIM_DESCRIPTIONS[k] && (
                                             <span className="font-sans text-[11px] text-fg-subtle">
                                                {CLAIM_DESCRIPTIONS[k]}
                                             </span>
                                          )}
                                       </div>
                                       <span className="break-all text-fg-muted">{formatClaimValue(k, v)}</span>
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </div>
                     </>
                  )}
               </div>
            </section>
         </div>
      </div>
   );
}
