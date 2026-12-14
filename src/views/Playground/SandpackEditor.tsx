"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const EDITOR_HEIGHT = 520;

const Sandpack = dynamic(() => import("@codesandbox/sandpack-react").then((m) => m.Sandpack), {
   ssr: false,
   loading: () => (
      <div
         style={{ height: EDITOR_HEIGHT * 2 }}
         className="flex items-center justify-center md:!h-[520px]">
         <span className="meta">Loading editor…</span>
      </div>
   ),
});

export default function SandpackEditor({ code }: { code: string }) {
   const { resolvedTheme } = useTheme();
   return (
      <Sandpack
         template="vanilla"
         theme={resolvedTheme === "dark" ? "dark" : "light"}
         files={{ "/index.js": code }}
         options={{
            showLineNumbers: true,
            showTabs: false,
            editorHeight: EDITOR_HEIGHT,
            autorun: true,
            showConsoleButton: false,
            showConsole: true,
         }}
         customSetup={{ entry: "/index.js" }}
      />
   );
}
