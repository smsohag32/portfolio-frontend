"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import type { CodePreset } from "./presets";

const EDITOR_HEIGHT = 480;

const Sandpack = dynamic(() => import("@codesandbox/sandpack-react").then((m) => m.Sandpack), {
   ssr: false,
   loading: () => (
      <div
         style={{ height: EDITOR_HEIGHT }}
         className="flex items-center justify-center bg-surface-2">
         <span className="meta">Loading sandbox…</span>
      </div>
   ),
});

export default function SandpackEditor({
   preset,
   resetKey,
}: {
   preset: CodePreset;
   resetKey: number;
}) {
   const { resolvedTheme } = useTheme();

   return (
      <Sandpack
         key={`${preset.id}-${resetKey}`}
         template={preset.template}
         theme={resolvedTheme === "dark" ? "dark" : "light"}
         files={preset.files}
         options={{
            showLineNumbers: true,
            showTabs: Object.keys(preset.files).length > 1,
            editorHeight: EDITOR_HEIGHT,
            autorun: true,
            showConsoleButton: true,
            showConsole: preset.showConsole,
            showNavigator: false,
            layout: preset.showPreview ? "preview" : "console",
         }}
         customSetup={{ entry: preset.entry }}
      />
   );
}
