import { NextRequest, NextResponse } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const TIMEOUT_MS = 15_000;

function isPrivateHost(hostname: string): boolean {
   const lower = hostname.toLowerCase();
   if (
      lower === "localhost" ||
      lower === "0.0.0.0" ||
      lower === "::1" ||
      lower.endsWith(".local") ||
      lower.endsWith(".internal")
   ) {
      return true;
   }
   // Block private IPv4 ranges & cloud metadata IPs
   const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
   if (ipv4) {
      const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
      if (
         a === 10 ||
         a === 127 ||
         a === 0 ||
         (a === 169 && b === 254) ||
         (a === 172 && b >= 16 && b <= 31) ||
         (a === 192 && b === 168)
      ) {
         return true;
      }
   }
   return false;
}

export async function POST(req: NextRequest) {
   try {
      const payload = (await req.json()) as {
         url?: string;
         method?: string;
         headers?: Record<string, string>;
         body?: string;
      };

      const rawUrl = payload.url?.trim();
      if (!rawUrl) {
         return NextResponse.json({ error: "Request URL is required." }, { status: 400 });
      }

      let parsedUrl: URL;
      try {
         parsedUrl = new URL(rawUrl);
      } catch {
         return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
      }

      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
         return NextResponse.json({ error: "Only http:// and https:// URLs are supported." }, { status: 400 });
      }

      if (isPrivateHost(parsedUrl.hostname)) {
         return NextResponse.json(
            { error: "Private/localhost hosts cannot be proxied. Switch mode to Direct (Browser) to hit localhost." },
            { status: 403 }
         );
      }

      const method = (payload.method || "GET").toUpperCase();
      if (!ALLOWED_METHODS.has(method)) {
         return NextResponse.json({ error: `Unsupported HTTP method: ${method}` }, { status: 400 });
      }

      const safeHeaders: Record<string, string> = {};
      if (payload.headers && typeof payload.headers === "object") {
         for (const [k, v] of Object.entries(payload.headers)) {
            const key = k.trim();
            if (!key) continue;
            const lower = key.toLowerCase();
            if (lower === "host" || lower === "content-length" || lower === "connection") continue;
            safeHeaders[key] = String(v);
         }
      }

      const hasBody = !["GET", "HEAD"].includes(method) && typeof payload.body === "string" && payload.body.length > 0;
      if (hasBody && Buffer.byteLength(payload.body!, "utf8") > MAX_BODY_BYTES) {
         return NextResponse.json({ error: "Request body exceeds 1 MB limit." }, { status: 413 });
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      const started = performance.now();

      try {
         const upstream = await fetch(parsedUrl.toString(), {
            method,
            headers: safeHeaders,
            body: hasBody ? payload.body : undefined,
            redirect: "follow",
            signal: controller.signal,
         });

         const elapsedMs = Math.round(performance.now() - started);
         const responseText = await upstream.text();
         const responseHeaders: Record<string, string> = {};
         upstream.headers.forEach((value, key) => {
            responseHeaders[key] = value;
         });

         return NextResponse.json({
            status: upstream.status,
            statusText: upstream.statusText,
            durationMs: elapsedMs,
            sizeBytes: Buffer.byteLength(responseText, "utf8"),
            headers: responseHeaders,
            body: responseText,
         });
      } finally {
         clearTimeout(timer);
      }
   } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
         return NextResponse.json({ error: `Request timed out after ${TIMEOUT_MS / 1000}s.` }, { status: 504 });
      }
      return NextResponse.json(
         { error: err instanceof Error ? err.message : "Failed to execute request." },
         { status: 502 }
      );
   }
}
