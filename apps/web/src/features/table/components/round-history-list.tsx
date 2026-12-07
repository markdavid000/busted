"use client";

import { cn } from "cn";
import { RetryButton } from "@/components/shared/retry-button";
import { tableCopy } from "../copy";
import type { RoundHistoryState } from "../hooks/use-round-history";
import type { RoundEnd } from "../lib/round-history";
import { HistoryBidLine } from "./history-bid-line";
import { historySlipVariants } from "./table-variants";

type NameOf = (player: string) => string;

function endLine(end: RoundEnd, nameOf: NameOf): string {
  if (end.kind === "timeout") return tableCopy.historyTimedOut(nameOf(end.player));
  return end.holds
    ? tableCopy.historyHeld(nameOf(end.loser))
    : tableCopy.historyCaught(nameOf(end.loser));
}

interface RoundHistoryListProps {
  history: RoundHistoryState;
  nameOf: NameOf;
}

export function RoundHistoryList({ history, nameOf }: RoundHistoryListProps) {
  if (history.status === "loading") {
    return (
      <span
        role="status"
        className="block h-8 w-full animate-pulse rounded-xl bg-cowrie/15 calm:animate-none"
      >
        <span className="sr-only">{tableCopy.loading}</span>
      </span>
    );
  }
  if (history.status === "failed") {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-cowrie/80">{tableCopy.historyProblem}</p>
        <RetryButton size="small" onClick={history.retry} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {history.rounds.map((round, index) => (
        <section key={round.round} className="flex flex-col gap-1.5">
          <h3 className="font-game text-xs tracking-wider text-cowrie/70 uppercase">
            {tableCopy.historyRound(round.round)}
          </h3>
          {index === 0 ? (
            round.bids.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {round.bids.map((bid, at) => (
                  <HistoryBidLine
                    key={`${at}-${bid.player}`}
                    bid={bid}
                    nameOf={nameOf}
                    latest={at === round.bids.length - 1 && !round.end}
                  />
                ))}
              </ul>
            ) : round.end ? null : (
              <p
                className={cn(
                  historySlipVariants(),
                  "border border-dashed border-cowrie/30 bg-transparent text-cowrie/70 shadow-none"
                )}
              >
                {tableCopy.historyNoBids}
              </p>
            )
          ) : null}
          {round.end ? (
            <p className={cn(historySlipVariants(), "leading-snug")}>
              {endLine(round.end, nameOf)}
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}
