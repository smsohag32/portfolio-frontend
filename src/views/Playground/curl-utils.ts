export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";

export interface KeyValueRow {
   id: string;
   key: string;
   value: string;
   enabled: boolean;
}

export interface ParsedCurl {
   method: HttpMethod;
   url: string;
   headers: { key: string; value: string }[];
   body: string;
}

const VALID_METHODS = new Set<HttpMethod>(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]);

/**
 * Shell-like tokenizer that supports single quotes, double quotes,
 * backslash escapes, multiline `\` continuations, and detects unclosed quotes.
 */
function tokenizeShell(input: string): { ok: true; tokens: string[] } | { ok: false; error: string } {
   const normalized = input.replace(/\\\r?\n/g, " ").trim();
   const tokens: string[] = [];
   let current = "";
   let quote: "'" | '"' | null = null;
   let i = 0;

   while (i < normalized.length) {
      const ch = normalized[i];

      if (quote) {
         if (ch === "\\" && quote === '"' && i + 1 < normalized.length) {
            current += normalized[i + 1];
            i += 2;
            continue;
         }
         if (ch === quote) {
            quote = null;
            i++;
            continue;
         }
         current += ch;
         i++;
         continue;
      }

      if (ch === "'" || ch === '"') {
         quote = ch;
         i++;
         continue;
      }

      if (ch === "\\" && i + 1 < normalized.length) {
         current += normalized[i + 1];
         i += 2;
         continue;
      }

      if (/\s/.test(ch)) {
         if (current.length > 0) {
            tokens.push(current);
            current = "";
         }
         i++;
         continue;
      }

      current += ch;
      i++;
   }

   if (quote) {
      return {
         ok: false,
         error: `Unclosed ${quote === "'" ? "single" : "double"} quote (${quote}) in cURL command. Make sure every opening quote has a matching closing quote.`,
      };
   }

   if (current.length > 0) tokens.push(current);
   return { ok: true, tokens };
}

export function looksLikeCurl(text: string): boolean {
   const trimmed = text.trim();
   return /^curl(?:\s|$)/i.test(trimmed);
}

export function parseCurlCommand(raw: string): { ok: true; data: ParsedCurl } | { ok: false; error: string } {
   const trimmed = raw.trim();
   if (!trimmed) {
      return { ok: false, error: "Paste a cURL command to parse and run." };
   }

   const tokenized = tokenizeShell(trimmed);
   if (!tokenized.ok) {
      return tokenized;
   }

   const { tokens } = tokenized;
   if (tokens.length === 0) {
      return { ok: false, error: "Paste a cURL command to parse and run." };
   }

   let start = 0;
   if (tokens[0].toLowerCase() === "curl") {
      start = 1;
   } else {
      return {
         ok: false,
         error: `Expected command to start with "curl". Example: curl -X GET https://api.github.com/users/sohag-sheik`,
      };
   }

   if (tokens.length === 1) {
      return {
         ok: false,
         error: "Incomplete cURL command — add a target URL after `curl`.",
      };
   }

   let method: HttpMethod | null = null;
   let url = "";
   const headers: { key: string; value: string }[] = [];
   const bodyParts: string[] = [];

   for (let i = start; i < tokens.length; i++) {
      const t = tokens[i];

      if (t === "-X" || t === "--request") {
         if (i + 1 >= tokens.length) {
            return { ok: false, error: `Missing HTTP method after ${t} flag (e.g. -X POST).` };
         }
         const m = tokens[++i].toUpperCase() as HttpMethod;
         if (!VALID_METHODS.has(m)) {
            return {
               ok: false,
               error: `Unsupported HTTP method "${m}". Supported methods: GET, POST, PUT, PATCH, DELETE, HEAD.`,
            };
         }
         method = m;
         continue;
      }

      if (t === "-I" || t === "--head") {
         method = "HEAD";
         continue;
      }

      if (t === "-H" || t === "--header") {
         if (i + 1 >= tokens.length) {
            return { ok: false, error: `Missing header value after ${t} flag (e.g. -H "Accept: application/json").` };
         }
         const headerLine = tokens[++i];
         const sep = headerLine.indexOf(":");
         if (sep <= 0) {
            return {
               ok: false,
               error: `Invalid header "${headerLine}". Headers must use "Name: Value" format.`,
            };
         }
         headers.push({
            key: headerLine.slice(0, sep).trim(),
            value: headerLine.slice(sep + 1).trim(),
         });
         continue;
      }

      if (
         t === "-d" ||
         t === "--data" ||
         t === "--data-raw" ||
         t === "--data-binary" ||
         t === "--data-urlencode"
      ) {
         if (i + 1 >= tokens.length) {
            return { ok: false, error: `Missing request body after ${t} flag.` };
         }
         bodyParts.push(tokens[++i]);
         continue;
      }

      if (t === "--url") {
         if (i + 1 >= tokens.length) {
            return { ok: false, error: "Missing URL after --url flag." };
         }
         url = tokens[++i];
         continue;
      }

      if (t === "-u" || t === "--user") {
         if (i + 1 < tokens.length) {
            const creds = tokens[++i];
            try {
               headers.push({ key: "Authorization", value: `Basic ${btoa(creds)}` });
            } catch {
               // ignore
            }
         }
         continue;
      }

      // Skip common curl flags that take no argument (like -s, -k, -L, -v, --compressed)
      if (t.startsWith("-")) {
         continue;
      }

      if (!url) {
         url = t;
      }
   }

   if (!url) {
      return {
         ok: false,
         error: "No URL found in cURL command. Include an http:// or https:// endpoint.",
      };
   }

   if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
   }

   try {
      const parsed = new URL(url);
      if (!parsed.hostname || !parsed.hostname.includes(".") && parsed.hostname !== "localhost") {
         return {
            ok: false,
            error: `Invalid URL "${url}". Check the domain name and protocol.`,
         };
      }
   } catch {
      return {
         ok: false,
         error: `Malformed URL "${url}". Make sure the URL is properly formatted.`,
      };
   }

   const body = bodyParts.join("&");
   const resolvedMethod: HttpMethod = method ?? (body ? "POST" : "GET");

   return {
      ok: true,
      data: {
         method: resolvedMethod,
         url,
         headers,
         body,
      },
   };
}

export function buildCurlCommand(params: {
   method: HttpMethod;
   url: string;
   headers: KeyValueRow[];
   body: string;
}): string {
   const parts: string[] = [`curl -X ${params.method} '${params.url.replace(/'/g, "'\\''")}'`];

   for (const h of params.headers) {
      if (!h.enabled || !h.key.trim()) continue;
      const line = `${h.key.trim()}: ${h.value}`;
      parts.push(`  -H '${line.replace(/'/g, "'\\''")}'`);
   }

   if (!["GET", "HEAD"].includes(params.method) && params.body.trim()) {
      parts.push(`  -d '${params.body.replace(/'/g, "'\\''")}'`);
   }

   return parts.join(" \\\n");
}

export interface JsonToken {
   type: "key" | "string" | "number" | "boolean" | "null" | "punct";
   text: string;
}

const JSON_TOKEN_RE =
   /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

export function tokenizeJsonLine(line: string): JsonToken[] {
   const tokens: JsonToken[] = [];
   let last = 0;
   let m: RegExpExecArray | null;
   JSON_TOKEN_RE.lastIndex = 0;

   while ((m = JSON_TOKEN_RE.exec(line)) !== null) {
      if (m.index > last) {
         tokens.push({ type: "punct", text: line.slice(last, m.index) });
      }
      const raw = m[0];
      if (raw.startsWith('"')) {
         if (raw.endsWith(":")) {
            tokens.push({ type: "key", text: raw.slice(0, -1) });
            tokens.push({ type: "punct", text: ":" });
         } else {
            tokens.push({ type: "string", text: raw });
         }
      } else if (raw === "true" || raw === "false") {
         tokens.push({ type: "boolean", text: raw });
      } else if (raw === "null") {
         tokens.push({ type: "null", text: raw });
      } else {
         tokens.push({ type: "number", text: raw });
      }
      last = m.index + raw.length;
   }

   if (last < line.length) {
      tokens.push({ type: "punct", text: line.slice(last) });
   }

   return tokens;
}

export function formatBytes(bytes: number): string {
   if (bytes < 1024) return `${bytes} B`;
   if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
   return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
