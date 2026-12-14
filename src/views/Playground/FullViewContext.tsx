"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface FullViewContextValue {
   fullView: boolean;
   setFullView: (value: boolean | ((prev: boolean) => boolean)) => void;
}

const FullViewContext = createContext<FullViewContextValue | null>(null);

export function FullViewProvider({ children }: { children: ReactNode }) {
   const [fullView, setFullView] = useState(false);

   return (
      <FullViewContext.Provider value={{ fullView, setFullView }}>
         {children}
      </FullViewContext.Provider>
   );
}

export function useFullView() {
   const ctx = useContext(FullViewContext);
   const [fallback, setFallback] = useState(false);
   if (ctx) return ctx;
   return { fullView: fallback, setFullView: setFallback };
}
