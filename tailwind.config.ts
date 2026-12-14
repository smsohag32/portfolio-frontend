/* eslint-disable @typescript-eslint/no-require-imports */
import type { Config } from "tailwindcss";

/**
 * Design tokens live in src/app/globals.css as CSS variables so light/dark
 * switch without re-rendering. Tailwind only maps names onto them.
 *
 * Site palette:   canvas · surface · surface-2 · fg (muted, subtle) · hairline · signal
 * shadcn palette: background · foreground · card · muted · ... (kept for the dashboard UI kit)
 */
const config: Config = {
   darkMode: ["class"],
   content: [
      "./src/views/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/lib/**/*.{js,ts,jsx,tsx}",
   ],
   theme: {
      extend: {
         colors: {
            canvas: "var(--canvas)",
            surface: {
               DEFAULT: "var(--surface)",
               2: "var(--surface-2)",
            },
            fg: {
               DEFAULT: "var(--fg)",
               muted: "var(--fg-muted)",
               subtle: "var(--fg-subtle)",
            },
            hairline: {
               DEFAULT: "var(--hairline)",
               strong: "var(--hairline-strong)",
            },
            signal: {
               DEFAULT: "var(--signal)",
               soft: "var(--signal-soft)",
            },

            background: "hsl(var(--background))",
            foreground: "hsl(var(--foreground))",
            card: {
               DEFAULT: "hsl(var(--card))",
               foreground: "hsl(var(--card-foreground))",
            },
            popover: {
               DEFAULT: "hsl(var(--popover))",
               foreground: "hsl(var(--popover-foreground))",
            },
            primary: {
               DEFAULT: "hsl(var(--primary))",
               foreground: "hsl(var(--primary-foreground))",
            },
            secondary: {
               DEFAULT: "hsl(var(--secondary))",
               foreground: "hsl(var(--secondary-foreground))",
            },
            muted: {
               DEFAULT: "hsl(var(--muted))",
               foreground: "hsl(var(--muted-foreground))",
            },
            accent: {
               DEFAULT: "hsl(var(--accent))",
               foreground: "hsl(var(--accent-foreground))",
            },
            destructive: {
               DEFAULT: "hsl(var(--destructive))",
               foreground: "hsl(var(--destructive-foreground))",
            },
            border: "var(--hairline)",
            input: "var(--hairline-strong)",
            ring: "var(--signal)",
            chart: {
               "1": "hsl(var(--chart-1))",
               "2": "hsl(var(--chart-2))",
               "3": "hsl(var(--chart-3))",
               "4": "hsl(var(--chart-4))",
               "5": "hsl(var(--chart-5))",
            },
            // Legacy names still referenced by the dashboard views.
            title: "#232323",
            des: "#4D4D4D",
            nOrange: "#ff7900",
            secondaryBg: "#ff923325",
            lightDark: "#1B1B1B",
            lightWhite: "#FFFFFF",
            grayWhite: "#727272 ",
            mainBg: "#101011",
            lightOrange: "#ff923325",

            sidebar: {
               DEFAULT: "hsl(var(--sidebar-background))",
               foreground: "hsl(var(--sidebar-foreground))",
               primary: "hsl(var(--sidebar-primary))",
               "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
               accent: "hsl(var(--sidebar-accent))",
               "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
               border: "hsl(var(--sidebar-border))",
               ring: "hsl(var(--sidebar-ring))",
            },
         },
         borderRadius: {
            lg: "var(--radius)",
            md: "calc(var(--radius) - 2px)",
            sm: "calc(var(--radius) - 4px)",
         },
         fontFamily: {
            sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
            mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
            // Aliases kept so older class names keep resolving.
            outfit: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
            flecha: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
         },
         letterSpacing: {
            display: "-0.035em",
            heading: "-0.03em",
            snug: "-0.02em",
            label: "0.08em",
         },
         transitionTimingFunction: {
            out: "cubic-bezier(0.22, 1, 0.36, 1)",
         },
         maxWidth: {
            prose: "42rem",
         },
      },
   },
   plugins: [require("tailwindcss-animate")],
};
export default config;
