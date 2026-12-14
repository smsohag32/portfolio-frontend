import { Marked, type Tokens } from "marked";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import javascript from "highlight.js/lib/languages/javascript";
import css from "highlight.js/lib/languages/css";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import xml from "highlight.js/lib/languages/xml";
import plaintext from "highlight.js/lib/languages/plaintext";
import { slugify } from "./types";

hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("css", css);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("json", json);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("plaintext", plaintext);

const LANG_ALIAS: Record<string, string> = {
   ts: "typescript",
   tsx: "typescript",
   typescript: "typescript",
   js: "javascript",
   jsx: "javascript",
   mjs: "javascript",
   javascript: "javascript",
   css: "css",
   sh: "bash",
   shell: "bash",
   bash: "bash",
   zsh: "bash",
   json: "json",
   html: "xml",
   xml: "xml",
   svg: "xml",
   text: "plaintext",
   txt: "plaintext",
};

const LANG_LABEL: Record<string, string> = {
   ts: "TypeScript",
   tsx: "TSX",
   typescript: "TypeScript",
   js: "JavaScript",
   jsx: "JSX",
   javascript: "JavaScript",
   css: "CSS",
   sh: "Shell",
   bash: "Shell",
   shell: "Shell",
   json: "JSON",
   html: "HTML",
   xml: "XML",
};

const CALLOUTS: Record<string, { label: string; cls: string }> = {
   NOTE: { label: "Note", cls: "callout-note" },
   TIP: { label: "Tip", cls: "callout-tip" },
   IMPORTANT: { label: "Important", cls: "callout-note" },
   WARNING: { label: "Warning", cls: "callout-warning" },
   CAUTION: { label: "Caution", cls: "callout-warning" },
};

const COPY_ICON =
   '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor"/><path d="M8.5 1.5h-6a1 1 0 0 0-1 1v6" fill="none" stroke="currentColor"/></svg>';

export interface TocHeading {
   id: string;
   text: string;
   depth: 2 | 3;
}

export interface RenderedMarkdown {
   html: string;
   headings: TocHeading[];
}

function escapeHtml(s: string) {
   return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
}

function decodeEntities(s: string) {
   return s
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&");
}

function safeHref(href: string | null | undefined): string | null {
   if (!href) return null;
   const h = href.trim();
   if (/^(https?:|mailto:|#|\/(?!\/))/i.test(h)) return h;
   return null;
}

/**
 * Markdown → HTML + table of contents. Pure and synchronous, so the same
 * output is produced on the server (article page) and in the admin preview.
 * Raw HTML in the source is escaped, never executed.
 */
export function renderMarkdown(source: string): RenderedMarkdown {
   const headings: TocHeading[] = [];
   const usedIds = new Map<string, number>();

   const marked = new Marked({ gfm: true, breaks: false });

   marked.use({
      renderer: {
         heading({ tokens, depth }: Tokens.Heading) {
            const inner = this.parser.parseInline(tokens);
            const text = decodeEntities(inner.replace(/<[^>]+>/g, "")).trim();
            const level = Math.min(Math.max(depth, 2), 4);
            let id = slugify(text) || "section";
            const n = usedIds.get(id) ?? 0;
            usedIds.set(id, n + 1);
            if (n > 0) id = `${id}-${n}`;
            if (level === 2 || level === 3) headings.push({ id, text, depth: level });
            return `<h${level} id="${id}"><a class="anchor" href="#${id}">${inner}</a></h${level}>\n`;
         },

         code({ text, lang }: Tokens.Code) {
            const info = (lang || "").trim();
            const raw = info.split(/\s+/)[0]?.toLowerCase() || "";
            const title = info.match(/title="([^"]+)"/)?.[1];
            const language = LANG_ALIAS[raw];
            const body =
               language && hljs.getLanguage(language)
                  ? hljs.highlight(text, { language, ignoreIllegals: true }).value
                  : escapeHtml(text);
            const label = escapeHtml(title || LANG_LABEL[raw] || raw || "Code");
            return (
               `<div class="code-block">` +
               `<div class="code-head"><span>${label}</span>` +
               `<button type="button" class="code-copy" data-copy aria-label="Copy code">${COPY_ICON}<span>Copy</span></button></div>` +
               `<pre><code class="hljs language-${escapeHtml(raw || "text")}">${body}</code></pre>` +
               `</div>\n`
            );
         },

         blockquote({ tokens }: Tokens.Blockquote) {
            const body = this.parser.parse(tokens);
            const m = body.match(/^<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|<br>)?/i);
            if (!m) return `<blockquote>${body}</blockquote>\n`;
            const kind = CALLOUTS[m[1].toUpperCase()];
            const rest = body.slice(m[0].length).replace(/^\s*<\/p>/, "");
            const content = rest.startsWith("<") ? rest : `<p>${rest}`;
            return `<aside class="callout ${kind.cls}" role="note"><span class="callout-label">${kind.label}</span>${content}</aside>\n`;
         },

         html({ text }: Tokens.HTML | Tokens.Tag) {
            return escapeHtml(text);
         },

         link({ href, title, tokens }: Tokens.Link) {
            const inner = this.parser.parseInline(tokens);
            const url = safeHref(href);
            if (!url) return inner;
            const external = /^https?:/i.test(url);
            const t = title ? ` title="${escapeHtml(title)}"` : "";
            const ext = external ? ' target="_blank" rel="noopener noreferrer"' : "";
            return `<a href="${escapeHtml(url)}"${t}${ext}>${inner}</a>`;
         },

         image({ href, title, text }: Tokens.Image) {
            const url = safeHref(href);
            if (!url) return escapeHtml(text);
            // Optional intrinsic size via URL fragment: image.png#1600x900
            const dims = url.match(/#(\d{2,5})x(\d{2,5})$/);
            const src = dims ? url.slice(0, dims.index) : url;
            const size = dims
               ? ` width="${dims[1]}" height="${dims[2]}"`
               : ' style="aspect-ratio:16/9;object-fit:contain"';
            const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : "";
            return `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(text)}"${size} loading="lazy" decoding="async">${caption}</figure>`;
         },
      },
   });

   let html = marked.parse(source || "", { async: false }) as string;
   // Images are block-level figures; unwrap the paragraph marked puts around them.
   html = html
      .replace(/<p>(<figure>[\s\S]*?<\/figure>)<\/p>/g, "$1")
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, "</table></div>");

   return { html, headings };
}
