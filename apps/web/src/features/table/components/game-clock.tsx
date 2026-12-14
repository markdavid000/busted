import { cn } from "cn";
import { formatCountdown } from "@/lib/time";
import { tableCopy } from "../copy";
import { badgeLabelVariants, badgeVariants } from "./table-variants";

const URGENT_MS = 60_000;

interface GameClockProps {
  leftMs: number;
}

export function GameClock({ leftMs }: GameClockProps) {
  const clock = formatCountdown(leftMs).replace(/^00:/, "");
  const urgent = leftMs <= URGENT_MS;
  return (
    <span
      role="timer"
      aria-label={`${tableCopy.gameEndsIn} ${clock}`}
      data-urgent={urgent}
      className={cn(
        badgeVariants({ tone: urgent ? "urgent" : "wooden" }),
        "flex-col justify-center px-3.5 leading-none max-[40rem]:px-2.5 phone:px-2.5",
        urgent && "animate-pulse calm:animate-none"
      )}
    >
      <span aria-hidden className={badgeLabelVariants()}>
        {tableCopy.timeLabel}
      </span>
      <span aria-hidden className="font-heading text-xl tabular-nums phone:text-sm">
        {clock}
      </span>
    </span>
  );
}
