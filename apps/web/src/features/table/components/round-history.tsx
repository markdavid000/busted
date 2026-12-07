"use client";

import { cn } from "cn";
import { PatternBand } from "@/components/shared/pattern-band";
import { tableCopy } from "../copy";
import type { RoundHistoryState } from "../hooks/use-round-history";
import { RoundHistoryList } from "./round-history-list";

interface RoundHistoryProps {
  history: RoundHistoryState;
  nameOf: (player: string) => string;
}

export function RoundHistory({ history, nameOf }: RoundHistoryProps) {
  return (
    <div className="[perspective:900px]">
      <details
        open
        className={cn(
          "group w-72 origin-left overflow-hidden smooth-details rounded-2xl border-2 border-board-edge bg-board text-sm text-cowrie",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_6px_0_0_var(--color-board-edge),0_18px_30px_-12px_rgb(0_0_0/0.5)]",
          "transition-transform duration-300 motion-safe:[transform:rotateY(10deg)_rotateX(3deg)] motion-safe:hover:[transform:rotateY(0deg)_rotateX(0deg)]"
        )}
      >
        <summary className="flex cursor-pointer list-none flex-col font-game text-base focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:outline-none focus-visible:ring-inset">
          <PatternBand className="block h-3 w-full" />
          <span className="flex items-center justify-between gap-2 px-4 py-2.5">
            {tableCopy.history}
            <span
              aria-hidden
              className="mb-1 size-2 rotate-45 border-r-2 border-b-2 border-current transition-transform group-open:mt-1 group-open:mb-0 group-open:-rotate-135 calm:transition-none"
            />
          </span>
        </summary>
        <div className="max-h-[26vh] [scrollbar-width:thin] overflow-y-auto px-4 pb-4">
          <RoundHistoryList history={history} nameOf={nameOf} />
        </div>
      </details>
    </div>
  );
}
