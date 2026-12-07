"use client";

import { ActionButton } from "@/components/shared/action-button";
import { Appear } from "@/components/shared/appear";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { tableCopy } from "../copy";
import { useTipSteps } from "../hooks/use-tips-dialog";
import { TipPicture } from "./tip-picture";

interface TipCardsProps {
  onDone: () => void;
}

export function TipCards({ onDone }: TipCardsProps) {
  const tips = useTipSteps();
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <DialogTitle className="font-heading text-3xl">{tableCopy.tipsTitle}</DialogTitle>
      <Appear show swapKey={tips.tip} className="flex flex-col items-center gap-4">
        <TipPicture tip={tips.tip} />
        <DialogDescription className="text-lg leading-snug text-foreground">
          {tableCopy.firstTips[tips.tip]}
        </DialogDescription>
      </Appear>
      <p className="font-game text-sm text-muted-foreground">
        {tableCopy.tipCount(tips.step + 1, tips.total)}
      </p>
      {tips.last ? (
        <ActionButton tone="green" icon="tick" onClick={onDone}>
          {tableCopy.gotIt}
        </ActionButton>
      ) : (
        <ActionButton tone="green" icon="play" onClick={tips.next}>
          {tableCopy.nextTip}
        </ActionButton>
      )}
    </div>
  );
}
