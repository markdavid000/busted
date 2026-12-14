"use client";

import { showTips } from "@/lib/tips-request";
import { ActionButton } from "./action-button";
import { sharedCopy } from "./copy";

interface TipsButtonProps {
  className?: string;
}

export function TipsButton({ className }: TipsButtonProps) {
  return (
    <ActionButton
      className={className}
      tone="quiet"
      size="small"
      icon="target"
      aria-label={sharedCopy.gameTips}
      onClick={showTips}
    >
      <span className="hidden sm:inline">{sharedCopy.tips}</span>
    </ActionButton>
  );
}
