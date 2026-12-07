"use client";

import { PatternFrame } from "@/components/shared/pattern-band";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTipsDialog } from "../hooks/use-tips-dialog";
import { TipCards } from "./tip-cards";

export function FirstGameTips() {
  const dialog = useTipsDialog();
  return (
    <Dialog open={dialog.open} onOpenChange={(open) => (open ? undefined : dialog.done())}>
      <DialogContent className="sm:max-w-md">
        <PatternFrame roomy>
          <TipCards onDone={dialog.done} />
        </PatternFrame>
      </DialogContent>
    </Dialog>
  );
}
