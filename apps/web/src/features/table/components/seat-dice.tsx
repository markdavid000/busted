import type { Face } from "@busted/game";
import { cn } from "cn";
import { ActionButton } from "@/components/shared/action-button";
import { DieFace } from "@/components/shared/die";
import { RetryButton } from "@/components/shared/retry-button";
import { tableCopy } from "../copy";
import type { OwnDice } from "../hooks/use-own-dice";
import { faceWord } from "../lib/face-words";
import { HiddenDie } from "./hidden-die";
import type { SeatSize } from "../types";

interface SeatDiceProps {
  dice: number;
  ownDice: OwnDice | null;
  matching: readonly boolean[] | null;
  size: SeatSize;
}

const OWN_DIE_SIZE: Record<SeatSize, string> = {
  full: "size-9",
  tight: "size-8",
  compact: "size-9 phone:size-5 phone-upright:size-5",
};

export function SeatDice({ dice, ownDice, matching, size }: SeatDiceProps) {
  if (ownDice === null && size === "compact") {
    return (
      <span
        role="img"
        aria-label={tableCopy.hiddenDice(dice)}
        className="flex items-center gap-1 font-game text-sm leading-none"
      >
        <HiddenDie className="size-5 text-[0.55rem]" />
        {dice}
      </span>
    );
  }
  if (ownDice === null) {
    return (
      <span role="img" aria-label={tableCopy.hiddenDice(dice)} className="flex gap-1">
        {Array.from({ length: dice }, (_, index) => (
          <HiddenDie key={index} className="size-6 text-xs" />
        ))}
      </span>
    );
  }
  if (ownDice.status === "ready") {
    return (
      <span className="flex gap-1.5">
        {ownDice.faces.map((face: Face, index) => (
          <span
            key={index}
            role="img"
            aria-label={faceWord(face)}
            className={cn(
              "rounded-[24%] transition-transform",
              matching?.[index] && "-translate-y-1 ring-3 ring-seat-green"
            )}
          >
            <DieFace face={face} className={OWN_DIE_SIZE[size]} />
          </span>
        ))}
      </span>
    );
  }
  if (ownDice.status === "locked") {
    return (
      <ActionButton
        tone="yellow"
        size="small"
        icon="lock"
        title={tableCopy.diceLocked}
        working={ownDice.unlocking}
        workingLabel={tableCopy.unlockingDice}
        onClick={ownDice.unlock}
      >
        {tableCopy.showMyDice}
      </ActionButton>
    );
  }
  if (ownDice.status === "failed") {
    return <RetryButton size="small" title={tableCopy.diceProblem} onClick={ownDice.retry} />;
  }
  return (
    <span role="status" className="flex gap-1.5">
      <span className="sr-only">{tableCopy.rolling}</span>
      {Array.from({ length: dice }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className="size-9 animate-pulse rounded-lg bg-muted calm:animate-none"
        />
      ))}
    </span>
  );
}
