"use client";

import { useCallback, useMemo, useState, type ClipboardEvent } from "react";
import {
   AlertCircle,
   BookOpen,
   Check,
   CheckCircle2,
   ChevronDown,
   Clock,
   Copy,
   Globe,
   History,
   Loader2,
   Play,
   Plus,
   Send,
   Terminal,
   Trash2,
   WrapText,
   X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
   buildCurlCommand,
   formatBytes,
   looksLikeCurl,
   parseCurlCommand,
   tokenizeJsonLine,
   type HttpMethod,
   type KeyValueRow,
} from "./curl-utils";

interface ApiResponseData {
   status: number;
   statusText: string;
   durationMs: number;
   sizeBytes: number;
   headers: Record<string, string>;
   body: string;
}

interface HistoryEntry {
   id: string;
   method: HttpMethod;
   url: string;
   status: number;
   durationMs: number;
   headers: KeyValueRow[];
   body: string;
}

interface SampleRequest {
   label: string;
   description: string;
   method: HttpMethod;
   url: string;
   headers: { key: string; value: string }[];
   body: string;
}

const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"];

const METHOD_TEXT: Record<HttpMethod, string> = {
   GET: "text-emerald-600 dark:text-emerald-400",
   POST: "text-signal",
   PUT: "text-amber-600 dark:text-amber-400",
   PATCH: "text-violet-600 dark:text-violet-400",
   DELETE: "text-destructive",
   HEAD: "text-fg-muted",
};

const SAMPLES: SampleRequest[] = [
   {
      label: "GitHub User Profile",
      description: "api.github.com/users/sohag-sheik",
      method: "GET",
      url: "https://api.github.com/users/sohag-sheik",
      headers: [{ key: "Accept", value: "application/vnd.github+json" }],
      body: "",
   },
   {
      label: "Fetch Sample Post",
      description: "jsonplaceholder.typicode.com/posts/1",
      method: "GET",
      url: "https://jsonplaceholder.typicode.com/posts/1",
      headers: [{ key: "Accept", value: "application/json" }],
      body: "",
   },
   {
      label: "Create Resource (JSON)",
      description: "POST jsonplaceholder.typicode.com/posts",
      method: "POST",
      url: "https://jsonplaceholder.typicode.com/posts",
      headers: [{ key: "Content-Type", value: "application/json" }],
      body: JSON.stringify(
         {
            title: "Resilient API Patterns",
            body: "Testing JSON payloads from Developer Workbench",
            userId: 42,
         },
         null,
         2
      ),
   },
   {
      label: "HTTPBin Echo",
      description: "POST httpbin.org/anything",
      method: "POST",
      url: "https://httpbin.org/anything?source=workbench",
      headers: [
         { key: "Content-Type", value: "application/json" },
         { key: "X-Client", value: "sohagsheik-workbench" },
      ],
      body: JSON.stringify(
         {
            event: "settlement.created",
            amountCents: 145000,
            currency: "USD",
         },
         null,
         2
      ),
   },
];

// Clean overrides so shadcn Input/Textarea never show harsh white borders in dark mode
const SUBTLE_INPUT_CLS =
   "h-8 rounded-md border border-hairline bg-canvas px-2.5 font-mono text-[12px] text-fg shadow-none placeholder:text-fg-subtle hover:border-hairline-strong focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-canvas dark:text-fg dark:placeholder:text-fg-subtle dark:hover:border-hairline-strong dark:focus:border-signal dark:focus:ring-0";

const SUBTLE_TEXTAREA_CLS =
   "resize-none rounded-lg border border-hairline bg-canvas p-3 font-mono text-[12.5px] leading-relaxed text-fg shadow-none placeholder:text-fg-subtle hover:border-hairline-strong focus:border-signal focus:ring-0 focus:ring-offset-0 dark:border-hairline dark:bg-canvas dark:text-fg dark:placeholder:text-fg-subtle dark:hover:border-hairline-strong dark:focus:border-signal dark:focus:ring-0";

let rowSeq = 1;
const nextId = () => `row-${rowSeq++}`;

function makeRow(key = "", value = "", enabled = true): KeyValueRow {
   return { id: nextId(), key, value, enabled };
}

function parseQueryParams(rawUrl: string): KeyValueRow[] {
   try {
      const u = new URL(rawUrl);
      const rows: KeyValueRow[] = [];
      u.searchParams.forEach((value, key) => {
         rows.push(makeRow(key, value, true));
      });
      return rows;
   } catch {
      return [];
   }
}

function applyQueryParams(rawUrl: string, params: KeyValueRow[]): string {
   try {
      const u = new URL(rawUrl);
      u.search = "";
      for (const p of params) {
         if (p.enabled && p.key.trim()) {
            u.searchParams.append(p.key.trim(), p.value);
         }
      }
      return u.toString();
   } catch {
      return rawUrl;
   }
}

function statusTone(status: number): string {
   if (status >= 200 && status < 300)
      return "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25";
   if (status >= 300 && status < 400) return "text-signal bg-signal-soft border-signal/30";
   if (status >= 400 && status < 500)
      return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25";
   return "text-destructive bg-destructive/10 border-destructive/25";
}

function tokenColorClass(type: ReturnType<typeof tokenizeJsonLine>[number]["type"]): string {
   switch (type) {
      case "key":
         return "text-[var(--code-attr)]";
      case "string":
         return "text-[var(--code-string)]";
      case "number":
         return "text-[var(--code-number)]";
      case "boolean":
      case "null":
         return "text-[var(--code-keyword)] font-medium";
      default:
         return "text-fg-subtle";
   }
}

export default function ApiClientLab() {
   const [method, setMethod] = useState<HttpMethod>(SAMPLES[1].method);
   const [url, setUrl] = useState(SAMPLES[1].url);
   const [headers, setHeaders] = useState<KeyValueRow[]>(() =>
      SAMPLES[1].headers.map((h) => makeRow(h.key, h.value, true))
   );
   const [params, setParams] = useState<KeyValueRow[]>(() => parseQueryParams(SAMPLES[1].url));
   const [body, setBody] = useState(SAMPLES[1].body);
   const [mode, setMode] = useState<"proxy" | "direct">("proxy");

   const [reqTab, setReqTab] = useState<"params" | "headers" | "body" | "curl">("headers");
   const [resTab, setResTab] = useState<"pretty" | "raw" | "headers">("pretty");

   const [curlInput, setCurlInput] = useState("");
   const [curlBanner, setCurlBanner] = useState<{
      type: "success" | "error";
      message: string;
   } | null>(null);

   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [response, setResponse] = useState<ApiResponseData | null>(null);
   const [history, setHistory] = useState<HistoryEntry[]>([]);
   const [wrapLines, setWrapLines] = useState(true);
   const [copiedKey, setCopiedKey] = useState<string | null>(null);

   const generatedCurl = useMemo(
      () => buildCurlCommand({ method, url, headers, body }),
      [method, url, headers, body]
   );

   const bodyValidation = useMemo(() => {
      if (!body.trim()) return { valid: true, message: null as string | null };
      try {
         JSON.parse(body);
         return { valid: true, message: null as string | null };
      } catch (e) {
         return { valid: false, message: e instanceof Error ? e.message : "Invalid JSON" };
      }
   }, [body]);

   const parsedResponse = useMemo(() => {
      if (!response) return null;
      try {
         const parsed = JSON.parse(response.body);
         const pretty = JSON.stringify(parsed, null, 2);
         return { isJson: true, pretty, lines: pretty.split("\n") };
      } catch {
         return { isJson: false, pretty: response.body, lines: response.body.split("\n") };
      }
   }, [response]);

   const copyText = async (text: string, key: string) => {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
   };

   const handleUrlChange = (nextUrl: string) => {
      setUrl(nextUrl);
      setCurlBanner(null);
      setParams(parseQueryParams(nextUrl));
   };

   const handleParamsChange = (nextParams: KeyValueRow[]) => {
      setParams(nextParams);
      setUrl((prev) => applyQueryParams(prev, nextParams));
   };

   const loadSample = (sample: SampleRequest) => {
      setMethod(sample.method);
      setUrl(sample.url);
      setHeaders(sample.headers.map((h) => makeRow(h.key, h.value, true)));
      setParams(parseQueryParams(sample.url));
      setBody(sample.body);
      setError(null);
      setCurlBanner(null);
      if (sample.body) setReqTab("body");
   };

   const executeRequest = useCallback(
      async (override?: { method: HttpMethod; url: string; headers: KeyValueRow[]; body: string }) => {
         // If user typed/pasted a raw curl command directly in the URL bar and clicked Send
         if (!override && looksLikeCurl(url)) {
            const parsed = parseCurlCommand(url);
            if (!parsed.ok) {
               setCurlBanner({ type: "error", message: parsed.error });
               return;
            }
            const nextHeaders = parsed.data.headers.map((h) => makeRow(h.key, h.value, true));
            let nextBody = parsed.data.body;
            try {
               if (nextBody) nextBody = JSON.stringify(JSON.parse(nextBody), null, 2);
            } catch {
               // keep raw
            }
            setMethod(parsed.data.method);
            setUrl(parsed.data.url);
            setHeaders(nextHeaders.length > 0 ? nextHeaders : [makeRow("Accept", "application/json", true)]);
            setParams(parseQueryParams(parsed.data.url));
            setBody(nextBody);
            setCurlInput(url);
            setCurlBanner({
               type: "success",
               message: `Parsed cURL: ${parsed.data.method} · ${parsed.data.headers.length} header${
                  parsed.data.headers.length === 1 ? "" : "s"
               }${nextBody ? " · body attached" : ""}`,
            });
            override = {
               method: parsed.data.method,
               url: parsed.data.url,
               headers: nextHeaders,
               body: nextBody,
            };
         }

         const targetMethod = override?.method ?? method;
         const targetUrl = (override?.url ?? url).trim();
         const targetHeaders = override?.headers ?? headers;
         const targetBody = override?.body ?? body;

         if (!targetUrl) {
            setError("Enter a request URL or paste a cURL command first.");
            return;
         }

         const headerMap: Record<string, string> = {};
         for (const h of targetHeaders) {
            if (h.enabled && h.key.trim()) {
               headerMap[h.key.trim()] = h.value;
            }
         }

         setLoading(true);
         setError(null);

         try {
            let resData: ApiResponseData;

            if (mode === "proxy") {
               const proxyRes = await fetch("/api/playground/request", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                     url: targetUrl,
                     method: targetMethod,
                     headers: headerMap,
                     body: ["GET", "HEAD"].includes(targetMethod) ? undefined : targetBody,
                  }),
               });

               const data = await proxyRes.json();
               if (!proxyRes.ok) {
                  throw new Error(data.error || `Proxy error (${proxyRes.status})`);
               }
               resData = data as ApiResponseData;
            } else {
               const started = performance.now();
               const directRes = await fetch(targetUrl, {
                  method: targetMethod,
                  headers: headerMap,
                  body: ["GET", "HEAD"].includes(targetMethod) || !targetBody ? undefined : targetBody,
               });
               const durationMs = Math.round(performance.now() - started);
               const text = await directRes.text();
               const resHeaders: Record<string, string> = {};
               directRes.headers.forEach((v, k) => {
                  resHeaders[k] = v;
               });
               resData = {
                  status: directRes.status,
                  statusText: directRes.statusText,
                  durationMs,
                  sizeBytes: new TextEncoder().encode(text).length,
                  headers: resHeaders,
                  body: text,
               };
            }

            setResponse(resData);
            setResTab("pretty");
            setHistory((prev) => [
               {
                  id: `${Date.now()}-${Math.random()}`,
                  method: targetMethod,
                  url: targetUrl,
                  status: resData.status,
                  durationMs: resData.durationMs,
                  headers: targetHeaders,
                  body: targetBody,
               },
               ...prev.slice(0, 5),
            ]);
         } catch (err) {
            setError(
               err instanceof Error
                  ? err.message
                  : "Request failed. If hitting a remote API, switch to Proxy mode."
            );
         } finally {
            setLoading(false);
         }
      },
      [method, url, headers, body, mode]
   );

   const applyParsedCurl = (rawCurl: string, andRun: boolean) => {
      const parsed = parseCurlCommand(rawCurl);
      if (!parsed.ok) {
         setCurlBanner({ type: "error", message: parsed.error });
         return;
      }

      const nextHeaders = parsed.data.headers.map((h) => makeRow(h.key, h.value, true));
      let nextBody = parsed.data.body;
      try {
         if (nextBody) nextBody = JSON.stringify(JSON.parse(nextBody), null, 2);
      } catch {
         // keep raw body
      }

      setMethod(parsed.data.method);
      setUrl(parsed.data.url);
      setHeaders(nextHeaders.length > 0 ? nextHeaders : [makeRow("Accept", "application/json", true)]);
      setParams(parseQueryParams(parsed.data.url));
      setBody(nextBody);
      setCurlInput(rawCurl);
      setError(null);
      setCurlBanner({
         type: "success",
         message: `Imported cURL (${parsed.data.method} · ${parsed.data.headers.length} header${
            parsed.data.headers.length === 1 ? "" : "s"
         }${nextBody ? " · body loaded" : ""})`,
      });

      if (andRun) {
         void executeRequest({
            method: parsed.data.method,
            url: parsed.data.url,
            headers: nextHeaders,
            body: nextBody,
         });
      }
   };

   // Auto-detect cURL paste directly inside the URL bar (just like Postman!)
   const handleUrlPaste = (e: ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData("text");
      if (looksLikeCurl(pasted)) {
         e.preventDefault();
         applyParsedCurl(pasted, false);
      }
   };

   const formatRequestBody = () => {
      try {
         setBody(JSON.stringify(JSON.parse(body), null, 2));
      } catch {
         // invalid json
      }
   };

   const activeHeadersCount = headers.filter((h) => h.enabled && h.key.trim()).length;
   const activeParamsCount = params.filter((p) => p.enabled && p.key.trim()).length;

   return (
      <div className="flex flex-1 flex-col gap-3">
         {/* Unified IDE-Style Workbench Shell */}
         <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-hairline bg-surface">
            {/* Top Toolbar: Mode, Examples, cURL actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-surface-2/35 px-3.5 py-2">
               <div className="flex flex-wrap items-center gap-2">
                  {/* Examples Dropdown (clean, no AI sparkle clutter) */}
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <button
                           type="button"
                           className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-surface px-2.5 text-[12px] font-medium text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                           <BookOpen className="h-3.5 w-3.5" />
                           <span>Examples</span>
                           <ChevronDown className="h-3 w-3 opacity-70" />
                        </button>
                     </DropdownMenuTrigger>
                     <DropdownMenuContent
                        align="start"
                        sideOffset={6}
                        className="z-[100] w-72 border-hairline bg-surface p-1.5 shadow-xl">
                        {SAMPLES.map((s) => (
                           <DropdownMenuItem
                              key={s.label}
                              onClick={() => loadSample(s)}
                              className="flex items-start gap-2.5 rounded-md px-2.5 py-2 focus:bg-surface-2">
                              <span
                                 className={cn(
                                    "mt-0.5 w-11 shrink-0 font-mono text-[10.5px] font-semibold",
                                    METHOD_TEXT[s.method]
                                 )}>
                                 {s.method}
                              </span>
                              <span className="min-w-0">
                                 <span className="block text-[12.5px] font-medium text-fg">{s.label}</span>
                                 <span className="block truncate font-mono text-[11px] text-fg-subtle">
                                    {s.description}
                                 </span>
                              </span>
                           </DropdownMenuItem>
                        ))}
                     </DropdownMenuContent>
                  </DropdownMenu>

                  <button
                     type="button"
                     onClick={() => setReqTab("curl")}
                     className={cn(
                        "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
                        reqTab === "curl"
                           ? "border-signal/35 bg-signal-soft text-signal"
                           : "border-hairline bg-surface text-fg-muted hover:border-hairline-strong hover:text-fg"
                     )}>
                     <Terminal className="h-3.5 w-3.5" />
                     <span>Paste cURL</span>
                  </button>
               </div>

               <div className="flex flex-wrap items-center gap-2">
                  {/* Proxy vs Direct Segmented Switch */}
                  <div
                     className="inline-flex rounded-md border border-hairline bg-canvas p-0.5"
                     role="group"
                     aria-label="Request execution mode">
                     <button
                        type="button"
                        onClick={() => setMode("proxy")}
                        className={cn(
                           "inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] transition-colors",
                           mode === "proxy" ? "bg-surface-2 font-medium text-fg" : "text-fg-subtle hover:text-fg"
                        )}>
                        <Globe className="h-3 w-3" />
                        Proxy
                     </button>
                     <button
                        type="button"
                        onClick={() => setMode("direct")}
                        className={cn(
                           "rounded px-2 py-0.5 font-mono text-[11px] transition-colors",
                           mode === "direct" ? "bg-surface-2 font-medium text-fg" : "text-fg-subtle hover:text-fg"
                        )}>
                        Direct
                     </button>
                  </div>

                  <button
                     type="button"
                     onClick={() => copyText(generatedCurl, "curl")}
                     className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-surface px-2.5 font-mono text-[11.5px] text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                     {copiedKey === "curl" ? (
                        <>
                           <Check className="h-3 w-3 text-signal" />
                           Copied
                        </>
                     ) : (
                        <>
                           <Copy className="h-3 w-3" />
                           Copy cURL
                        </>
                     )}
                  </button>
               </div>
            </div>

            {/* Unified Request Bar */}
            <div className="border-b border-hairline p-3">
               <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  {/* Joined Method + Smart URL/cURL Input */}
                  <div className="flex flex-1 items-center overflow-hidden rounded-lg border border-hairline-strong bg-canvas transition-colors focus-within:border-signal">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <button
                              type="button"
                              className={cn(
                                 "inline-flex h-10 w-24 shrink-0 items-center justify-between px-3 font-mono text-[12px] font-semibold tracking-wide transition-colors hover:bg-surface-2/60",
                                 METHOD_TEXT[method]
                              )}>
                              {method}
                              <ChevronDown className="h-3.5 w-3.5 text-fg-subtle" />
                           </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                           align="start"
                           sideOffset={6}
                           className="z-[100] w-32 border-hairline bg-surface p-1 shadow-xl">
                           {METHODS.map((m) => (
                              <DropdownMenuItem
                                 key={m}
                                 onClick={() => setMethod(m)}
                                 className={cn(
                                    "rounded-md font-mono text-[12px] font-semibold focus:bg-surface-2",
                                    METHOD_TEXT[m]
                                 )}>
                                 {m}
                              </DropdownMenuItem>
                           ))}
                        </DropdownMenuContent>
                     </DropdownMenu>

                     <span className="h-5 w-px shrink-0 bg-hairline-strong" aria-hidden="true" />

                     <Input
                        value={url}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        onPaste={handleUrlPaste}
                        onKeyDown={(e) => {
                           if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              void executeRequest();
                           }
                        }}
                        placeholder="Enter URL or paste a cURL command…"
                        spellCheck={false}
                        className="h-10 flex-1 rounded-none border-0 bg-transparent px-3 font-mono text-[13px] text-fg shadow-none placeholder:text-fg-subtle focus:ring-0 focus:ring-offset-0 dark:border-0 dark:bg-transparent dark:text-fg dark:placeholder:text-fg-subtle dark:focus:ring-0"
                     />
                  </div>

                  <button
                     type="button"
                     disabled={loading}
                     onClick={() => void executeRequest()}
                     className="btn-primary h-10 shrink-0 rounded-lg px-5 text-[13.5px] disabled:opacity-60">
                     {loading ? (
                        <>
                           <Loader2 className="h-3.5 w-3.5 animate-spin" />
                           Sending
                        </>
                     ) : (
                        <>
                           <Send className="h-3.5 w-3.5" />
                           Send
                        </>
                     )}
                  </button>
               </div>

               {/* Inline cURL Import Confirmation or Friendly Error Diagnostic */}
               {curlBanner && (
                  <div
                     className={cn(
                        "mt-2.5 flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-[12.5px]",
                        curlBanner.type === "error"
                           ? "border-destructive/30 bg-destructive/10 text-destructive"
                           : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                     )}>
                     <div className="flex items-start gap-2">
                        {curlBanner.type === "error" ? (
                           <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                           <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <div>
                           <span className="font-medium">
                              {curlBanner.type === "error" ? "Invalid cURL: " : ""}
                           </span>
                           <span>{curlBanner.message}</span>
                        </div>
                     </div>
                     <button
                        type="button"
                        onClick={() => setCurlBanner(null)}
                        aria-label="Dismiss message"
                        className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100">
                        <X className="h-3.5 w-3.5" />
                     </button>
                  </div>
               )}
            </div>

            {/* Split Workspace: Request Builder (Left) | Response Viewer (Right) */}
            <div className="grid flex-1 grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0">
               {/* Left Pane: Request Details */}
               <div className="flex flex-col lg:col-span-5">
                  {/* Underline Tab Bar */}
                  <div className="flex items-center gap-1 border-b border-hairline px-3">
                     {(
                        [
                           { id: "params", label: "Params", count: activeParamsCount },
                           { id: "headers", label: "Headers", count: activeHeadersCount },
                           { id: "body", label: "Body", count: body.trim() ? 1 : 0 },
                           { id: "curl", label: "cURL", count: 0 },
                        ] as const
                     ).map((t) => {
                        const active = reqTab === t.id;
                        return (
                           <button
                              key={t.id}
                              type="button"
                              onClick={() => setReqTab(t.id)}
                              className={cn(
                                 "relative inline-flex h-10 items-center gap-1.5 px-2.5 text-[12.5px] font-medium transition-colors",
                                 active ? "text-fg" : "text-fg-muted hover:text-fg"
                              )}>
                              {t.label}
                              {t.count > 0 && (
                                 <span className="rounded-full bg-signal-soft px-1.5 font-mono text-[10px] text-signal tabular-nums">
                                    {t.count}
                                 </span>
                              )}
                              {active && (
                                 <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-signal" />
                              )}
                           </button>
                        );
                     })}
                  </div>

                  {/* Request Pane Content */}
                  <div className="min-h-[380px] flex-1 p-4">
                     {/* Params */}
                     {reqTab === "params" && (
                        <div className="space-y-2">
                           {params.length === 0 ? (
                              <p className="py-8 text-center text-[12.5px] text-fg-subtle">
                                 No query parameters yet. Add one below or type{" "}
                                 <code className="font-mono text-fg-muted">?key=value</code> in the URL.
                              </p>
                           ) : (
                              params.map((row) => (
                                 <div key={row.id} className="flex items-center gap-2">
                                    <Switch
                                       checked={row.enabled}
                                       onCheckedChange={(checked) =>
                                          handleParamsChange(
                                             params.map((r) => (r.id === row.id ? { ...r, enabled: checked } : r))
                                          )
                                       }
                                       className="scale-[0.72]"
                                       aria-label="Toggle query param"
                                    />
                                    <Input
                                       value={row.key}
                                       onChange={(e) =>
                                          handleParamsChange(
                                             params.map((r) => (r.id === row.id ? { ...r, key: e.target.value } : r))
                                          )
                                       }
                                       placeholder="Key"
                                       className={SUBTLE_INPUT_CLS}
                                    />
                                    <Input
                                       value={row.value}
                                       onChange={(e) =>
                                          handleParamsChange(
                                             params.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r))
                                          )
                                       }
                                       placeholder="Value"
                                       className={SUBTLE_INPUT_CLS}
                                    />
                                    <button
                                       type="button"
                                       onClick={() => handleParamsChange(params.filter((r) => r.id !== row.id))}
                                       className="rounded p-1 text-fg-subtle transition-colors hover:bg-surface-2 hover:text-destructive"
                                       aria-label="Remove param">
                                       <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                 </div>
                              ))
                           )}
                           <button
                              type="button"
                              onClick={() => handleParamsChange([...params, makeRow()])}
                              className="inline-flex items-center gap-1 rounded-md border border-dashed border-hairline-strong px-2.5 py-1.5 text-[12px] text-fg-muted transition-colors hover:border-signal hover:text-fg">
                              <Plus className="h-3.5 w-3.5" />
                              Add parameter
                           </button>
                        </div>
                     )}

                     {/* Headers */}
                     {reqTab === "headers" && (
                        <div className="space-y-2">
                           {headers.map((row) => (
                              <div key={row.id} className="flex items-center gap-2">
                                 <Switch
                                    checked={row.enabled}
                                    onCheckedChange={(checked) =>
                                       setHeaders(
                                          headers.map((r) => (r.id === row.id ? { ...r, enabled: checked } : r))
                                       )
                                    }
                                    className="scale-[0.72]"
                                    aria-label="Toggle header"
                                 />
                                 <Input
                                    value={row.key}
                                    onChange={(e) =>
                                       setHeaders(
                                          headers.map((r) => (r.id === row.id ? { ...r, key: e.target.value } : r))
                                       )
                                    }
                                    placeholder="Header"
                                    className={SUBTLE_INPUT_CLS}
                                 />
                                 <Input
                                    value={row.value}
                                    onChange={(e) =>
                                       setHeaders(
                                          headers.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r))
                                       )
                                    }
                                    placeholder="Value"
                                    className={SUBTLE_INPUT_CLS}
                                 />
                                 <button
                                    type="button"
                                    onClick={() => setHeaders(headers.filter((r) => r.id !== row.id))}
                                    className="rounded p-1 text-fg-subtle transition-colors hover:bg-surface-2 hover:text-destructive"
                                    aria-label="Remove header">
                                    <Trash2 className="h-3.5 w-3.5" />
                                 </button>
                              </div>
                           ))}
                           <div className="flex flex-wrap items-center gap-2 pt-1.5">
                              <button
                                 type="button"
                                 onClick={() => setHeaders([...headers, makeRow()])}
                                 className="inline-flex items-center gap-1 rounded-md border border-dashed border-hairline-strong px-2.5 py-1.5 text-[12px] text-fg-muted transition-colors hover:border-signal hover:text-fg">
                                 <Plus className="h-3.5 w-3.5" />
                                 Add header
                              </button>
                              <button
                                 type="button"
                                 onClick={() => setHeaders([...headers, makeRow("Authorization", "Bearer ", true)])}
                                 className="rounded-md border border-hairline px-2.5 py-1.5 text-[12px] text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                                 + Bearer token
                              </button>
                           </div>
                        </div>
                     )}

                     {/* Body */}
                     {reqTab === "body" && (
                        <div className="flex h-full flex-col gap-2.5">
                           <div className="flex items-center justify-between">
                              <span className="meta text-[11.5px]">
                                 {["GET", "HEAD"].includes(method)
                                    ? `${method} requests do not send a body`
                                    : "JSON payload"}
                              </span>
                              <div className="flex items-center gap-1.5">
                                 <button
                                    type="button"
                                    onClick={formatRequestBody}
                                    disabled={!bodyValidation.valid || !body.trim()}
                                    className="meta rounded border border-hairline px-2 py-0.5 text-[11px] transition-colors hover:border-hairline-strong hover:text-fg disabled:opacity-40">
                                    Format
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() => setBody("")}
                                    className="meta rounded border border-hairline px-2 py-0.5 text-[11px] transition-colors hover:border-hairline-strong hover:text-fg">
                                    Clear
                                 </button>
                              </div>
                           </div>

                           <Textarea
                              value={body}
                              onChange={(e) => setBody(e.target.value)}
                              spellCheck={false}
                              placeholder='{"key": "value"}'
                              className={cn(SUBTLE_TEXTAREA_CLS, "min-h-[300px] flex-1")}
                           />

                           {!bodyValidation.valid && (
                              <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11.5px] text-amber-600 dark:text-amber-400">
                                 JSON syntax: {bodyValidation.message}
                              </p>
                           )}
                        </div>
                     )}

                     {/* cURL Paste & Run */}
                     {reqTab === "curl" && (
                        <div className="flex h-full flex-col gap-3">
                           <p className="text-[12.5px] leading-relaxed text-fg-muted">
                              Paste any <code className="font-mono text-fg">curl</code> command — method, URL,
                              headers, and JSON body are parsed automatically. You can also paste cURL directly into
                              the URL bar above.
                           </p>

                           <Textarea
                              value={curlInput}
                              onChange={(e) => {
                                 setCurlInput(e.target.value);
                                 setCurlBanner(null);
                              }}
                              spellCheck={false}
                              placeholder={`curl -X POST 'https://httpbin.org/anything' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"hello": "world"}'`}
                              className={cn(SUBTLE_TEXTAREA_CLS, "min-h-[210px] flex-1")}
                           />

                           <div className="flex flex-wrap items-center gap-2">
                              <button
                                 type="button"
                                 onClick={() => applyParsedCurl(curlInput, true)}
                                 className="btn-primary h-8 rounded-lg px-3.5 text-[12.5px]">
                                 <Play className="h-3 w-3" />
                                 Run cURL
                              </button>
                              <button
                                 type="button"
                                 onClick={() => applyParsedCurl(curlInput, false)}
                                 className="btn-secondary h-8 rounded-lg px-3 text-[12.5px]">
                                 Load into fields
                              </button>
                              <button
                                 type="button"
                                 onClick={() => {
                                    setCurlInput(generatedCurl);
                                    setCurlBanner(null);
                                 }}
                                 className="meta ml-auto rounded-md border border-hairline px-2 py-1 text-[11.5px] transition-colors hover:border-hairline-strong hover:text-fg">
                                 Fill current
                              </button>
                           </div>
                        </div>
                     )}
                  </div>
               </div>

               {/* Right Pane: Formatted Response Viewer */}
               <div className="flex flex-col lg:col-span-7">
                  {/* Response Tab Bar & Status Telemetry */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-3">
                     <div className="flex items-center gap-1">
                        {(
                           [
                              ["pretty", "Pretty"],
                              ["raw", "Raw"],
                              [
                                 "headers",
                                 `Headers${response ? ` (${Object.keys(response.headers).length})` : ""}`,
                              ],
                           ] as const
                        ).map(([id, label]) => {
                           const active = resTab === id;
                           return (
                              <button
                                 key={id}
                                 type="button"
                                 onClick={() => setResTab(id)}
                                 className={cn(
                                    "relative inline-flex h-10 items-center px-2.5 text-[12.5px] font-medium transition-colors",
                                    active ? "text-fg" : "text-fg-muted hover:text-fg"
                                 )}>
                                 {label}
                                 {active && (
                                    <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-signal" />
                                 )}
                              </button>
                           );
                        })}
                     </div>

                     {response && (
                        <div className="flex flex-wrap items-center gap-2 py-1.5">
                           <span
                              className={cn(
                                 "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
                                 statusTone(response.status)
                              )}>
                              {response.status} {response.statusText}
                           </span>
                           <span className="meta inline-flex items-center gap-1 text-[11.5px] tabular-nums">
                              <Clock className="h-3 w-3" />
                              {response.durationMs}ms
                           </span>
                           <span className="meta text-[11.5px] tabular-nums">
                              {formatBytes(response.sizeBytes)}
                           </span>
                           <button
                              type="button"
                              onClick={() => setWrapLines((w) => !w)}
                              title="Toggle line wrap"
                              className={cn(
                                 "rounded border p-1 transition-colors",
                                 wrapLines
                                    ? "border-signal/30 bg-signal-soft text-signal"
                                    : "border-hairline text-fg-muted hover:text-fg"
                              )}>
                              <WrapText className="h-3.5 w-3.5" />
                           </button>
                           <button
                              type="button"
                              onClick={() =>
                                 copyText(parsedResponse ? parsedResponse.pretty : response.body, "response")
                              }
                              className="inline-flex items-center gap-1 rounded border border-hairline px-2 py-0.5 font-mono text-[11px] text-fg-muted transition-colors hover:border-hairline-strong hover:text-fg">
                              {copiedKey === "response" ? (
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
                     )}
                  </div>

                  {/* Response Body */}
                  <div className="relative min-h-[420px] max-h-[68vh] flex-1 overflow-auto bg-[var(--code-bg)]">
                     {loading && (
                        <div className="flex h-[420px] flex-col items-center justify-center gap-2 text-fg-muted">
                           <Loader2 className="h-5 w-5 animate-spin text-signal" />
                           <span className="meta">Sending {method} request…</span>
                        </div>
                     )}

                     {!loading && error && (
                        <div className="p-4">
                           <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3.5 font-mono text-[12.5px] text-destructive">
                              <p className="font-semibold">Request failed</p>
                              <p className="mt-1 opacity-90">{error}</p>
                           </div>
                        </div>
                     )}

                     {!loading && !error && !response && (
                        <div className="flex h-[420px] flex-col items-center justify-center gap-2 px-6 text-center">
                           <p className="text-[13.5px] font-medium text-fg-muted">No response yet</p>
                           <p className="max-w-xs text-[12px] text-fg-subtle">
                              Hit <span className="font-mono text-fg-muted">Send</span> or press{" "}
                              <kbd className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10.5px] text-fg-muted">
                                 Enter
                              </kbd>{" "}
                              to inspect the formatted response.
                           </p>
                        </div>
                     )}

                     {!loading && !error && response && parsedResponse && (
                        <>
                           {resTab === "pretty" && (
                              <div className="p-3.5 font-mono text-[12.5px] leading-[1.65]">
                                 {parsedResponse.isJson ? (
                                    <table className="w-full border-collapse">
                                       <tbody>
                                          {parsedResponse.lines.map((line, idx) => (
                                             <tr key={idx} className="hover:bg-surface-2/40">
                                                <td className="w-9 select-none pr-3 text-right align-top text-[11px] text-fg-subtle/50 tabular-nums">
                                                   {idx + 1}
                                                </td>
                                                <td
                                                   className={cn(
                                                      "align-top",
                                                      wrapLines ? "whitespace-pre-wrap break-words" : "whitespace-pre"
                                                   )}>
                                                   {tokenizeJsonLine(line).map((tok, ti) => (
                                                      <span key={ti} className={tokenColorClass(tok.type)}>
                                                         {tok.text}
                                                      </span>
                                                   ))}
                                                </td>
                                             </tr>
                                          ))}
                                       </tbody>
                                    </table>
                                 ) : (
                                    <pre
                                       className={cn(
                                          "text-fg",
                                          wrapLines ? "whitespace-pre-wrap break-words" : "whitespace-pre"
                                       )}>
                                       {response.body || "(Empty response body)"}
                                    </pre>
                                 )}
                              </div>
                           )}

                           {resTab === "raw" && (
                              <pre
                                 className={cn(
                                    "p-3.5 font-mono text-[12.5px] leading-relaxed text-fg",
                                    wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"
                                 )}>
                                 {response.body || "(Empty response body)"}
                              </pre>
                           )}

                           {resTab === "headers" && (
                              <div className="divide-y divide-hairline">
                                 {Object.entries(response.headers).map(([k, v]) => (
                                    <div
                                       key={k}
                                       className="grid grid-cols-1 gap-1 px-4 py-2 font-mono text-[12px] sm:grid-cols-[190px_1fr]">
                                       <span className="font-medium text-[var(--code-attr)]">{k}</span>
                                       <span className="break-all text-fg-muted">{v}</span>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </>
                     )}
                  </div>
               </div>
            </div>
         </div>

         {/* Compact Recent History Bar */}
         {history.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-2">
               <span className="meta mr-1 inline-flex items-center gap-1 text-[11.5px]">
                  <History className="h-3 w-3" />
                  Recent
               </span>
               {history.map((item) => (
                  <button
                     key={item.id}
                     type="button"
                     onClick={() => {
                        setMethod(item.method);
                        setUrl(item.url);
                        setHeaders(item.headers);
                        setBody(item.body);
                        setParams(parseQueryParams(item.url));
                        setCurlBanner(null);
                     }}
                     className="inline-flex max-w-[240px] items-center gap-1.5 rounded border border-hairline bg-canvas px-2 py-0.5 font-mono text-[11px] transition-colors hover:border-hairline-strong">
                     <span className={cn("font-semibold", METHOD_TEXT[item.method])}>{item.method}</span>
                     <span className="truncate text-fg-muted">{item.url.replace(/^https?:\/\//, "")}</span>
                     <span className="shrink-0 text-fg-subtle tabular-nums">{item.status}</span>
                  </button>
               ))}
            </div>
         )}
      </div>
   );
}
