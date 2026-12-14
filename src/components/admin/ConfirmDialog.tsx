"use client";

import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";

export default function ConfirmDialog({
   open,
   onOpenChange,
   title,
   description,
   confirmLabel = "Delete",
   busy = false,
   onConfirm,
}: {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   title: string;
   description: string;
   confirmLabel?: string;
   busy?: boolean;
   onConfirm: () => void;
}) {
   return (
      <Dialog
         open={open}
         onOpenChange={onOpenChange}>
         <DialogContent className="max-w-md">
            <DialogHeader>
               <DialogTitle className="text-[17px] font-semibold tracking-[-0.02em]">{title}</DialogTitle>
               <DialogDescription className="text-[14.5px] leading-[1.6] text-fg-muted">
                  {description}
               </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-2 gap-2">
               <button
                  type="button"
                  className="btn-secondary h-9 px-4"
                  onClick={() => onOpenChange(false)}>
                  Cancel
               </button>
               <button
                  type="button"
                  disabled={busy}
                  onClick={onConfirm}
                  className="btn h-9 bg-destructive px-4 text-white hover:opacity-90 disabled:opacity-60">
                  {busy ? "Working…" : confirmLabel}
               </button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
