import type { Bid } from "@busted/game";
import { cn } from "cn";
import { DieFace } from "@/components/shared/die";
import { tableCopy } from "../copy";
import { bidWords } from "../lib/face-words";

interface BidPillProps {
  bid: Bid;
  owner: string;
  compact: boolean;
}

export function BidPill({ bid, owner, compact }: BidPillProps) {
  return (
    <span
      aria-label={tableCopy.lastBidOf(owner, bidWords(bid))}
      className={cn(
        "flex items-center rounded-full border-2 border-seat-yellow-edge bg-seat-yellow font-game leading-none whitespace-nowrap text-seat-yellow-foreground shadow-[0_3px_0_0_var(--color-seat-yellow-edge)]",
        compact
          ? "gap-0.5 py-0.5 pr-0.5 pl-1 text-[0.7rem] phone:text-[0.65rem]"
          : "gap-1.5 py-1 pr-1.5 pl-2.5 text-lg"
      )}
    >
      {tableCopy.timesMark(bid.quantity)}
      <DieFace face={bid.face} className={compact ? "size-4 phone:size-3.5" : "size-7"} />
    </span>
  );
}
