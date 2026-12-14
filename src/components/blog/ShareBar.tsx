"use client";

import { useEffect, useState } from "react";
import CopyButton from "@/components/ui/copy-button";

export default function ShareBar({ title, url }: { title: string; url: string }) {
   const [canShare, setCanShare] = useState(false);
   useEffect(() => setCanShare(typeof navigator !== "undefined" && "share" in navigator), []);

   const enc = encodeURIComponent;
   const pill =
      "inline-flex h-8 items-center rounded-full border border-hairline px-3 font-mono text-[12px] text-fg-muted transition-colors duration-150 hover:border-hairline-strong hover:text-fg";

   return (
      <div className="flex flex-wrap items-center gap-2">
         <CopyButton
            value={url}
            label="Copy link"
            copiedLabel="Link copied"
         />
         {canShare ? (
            <button
               type="button"
               className={pill}
               onClick={() => navigator.share({ title, url }).catch(() => {})}>
               Share
            </button>
         ) : (
            <>
               <a
                  className={pill}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}>
                  LinkedIn
               </a>
               <a
                  className={pill}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`}>
                  X
               </a>
            </>
         )}
      </div>
   );
}
