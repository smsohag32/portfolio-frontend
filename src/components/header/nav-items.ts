export type NavToolIcon = "api" | "json" | "jwt" | "regex" | "codec";

export interface NavSubItem {
   path: string;
   label: string;
   description: string;
   badge?: string;
   icon?: NavToolIcon;
}

export interface NavItem {
   path: string;
   label: string;
   children?: NavSubItem[];
}

export const labSubItems: NavSubItem[] = [
   {
      path: "/playground/api-client",
      label: "API Client & cURL",
      description: "Send HTTP/cURL requests & inspect formatted JSON",
      badge: "HTTP",
      icon: "api",
   },
   {
      path: "/playground/json-schema",
      label: "JSON → TS & Zod",
      description: "Generate TypeScript interfaces & Zod schemas",
      badge: "TS / Zod",
      icon: "json",
   },
   {
      path: "/playground/jwt",
      label: "JWT Inspector",
      description: "Decode headers, payloads & claims 100% locally",
      badge: "Auth",
      icon: "jwt",
   },
   {
      path: "/playground/regex",
      label: "Regex Lab",
      description: "Test patterns, flags, capture groups & replace",
      badge: "Pattern",
      icon: "regex",
   },
   {
      path: "/playground/codec",
      label: "Base64 & URL Codec",
      description: "UTF-8 Base64, Base64URL & URL encode/decode",
      badge: "Codec",
      icon: "codec",
   },
];

export const navItems: NavItem[] = [
   { path: "/", label: "Home" },
   { path: "/portfolio", label: "Projects" },
   { path: "/experience", label: "Experience" },
   {
      path: "/playground",
      label: "Labs",
      children: labSubItems,
   },
   { path: "/blogs", label: "Blogs" },
   { path: "/about", label: "About" },
   { path: "/contact-me", label: "Contact" },
];
