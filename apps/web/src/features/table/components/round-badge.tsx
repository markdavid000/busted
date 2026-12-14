import { cn } from "cn";
import { tableCopy } from "../copy";
import { badgeLabelVariants, badgeVariants } from "./table-variants";
import { HiddenDie } from "./hidden-die";

interface RoundBadgeProps {
  round: number;
  diceInPlay: number;
  onOpen?: () => void;
}

export function RoundBadge({ round, diceInPlay, onOpen }: RoundBadgeProps) {
  const inside = <BadgeInside round={round} diceInPlay={diceInPlay} />;
  if (onOpen) {
    return (
      <button
        type="button"
        aria-label={tableCopy.openHistory(round, diceInPlay)}
        onClick={onOpen}
        className={cn(
          badgeVariants(),
          "gap-3 px-4 focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:outline-none max-[40rem]:gap-2 max-[40rem]:px-2.5"
        )}
      >
        {inside}
      </button>
    );
  }
  return (
    <span
      role="group"
      aria-label={tableCopy.roundLine(round, diceInPlay)}
      className={cn(
        badgeVariants(),
        "gap-3 px-4 max-[40rem]:gap-2 max-[40rem]:px-2.5 phone:gap-2 phone:px-2.5"
      )}
    >
      {inside}
    </span>
  );
}

interface BadgeInsideProps {
  round: number;
  diceInPlay: number;
}

function BadgeInside({ round, diceInPlay }: BadgeInsideProps) {
  return (
    <>
      <span aria-hidden className="flex flex-col items-center leading-none">
        <span className={badgeLabelVariants()}>{tableCopy.roundLabel}</span>
        <span className="font-heading text-2xl phone:text-base">{round}</span>
      </span>
      <span aria-hidden className="h-7 w-0.5 rounded-full bg-cowrie/25 phone:h-5" />
      <span
        aria-hidden
        className="flex items-center gap-1.5 font-game text-lg leading-none phone:gap-1 phone:text-sm"
      >
        <HiddenDie className="size-5 text-[0.55rem] phone:size-3.5 phone:text-[0.45rem]" />
        {diceInPlay}
        <span className="hidden text-xs opacity-80 sm:inline phone:text-[0.65rem]">
          {tableCopy.diceInPlayWord}
        </span>
      </span>
    </>
  );
}
