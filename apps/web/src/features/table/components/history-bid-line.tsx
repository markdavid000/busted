"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import { DieFace } from "@/components/shared/die";
import { isValidFace } from "@busted/game";
import { tableCopy } from "../copy";
import type { HistoryBid } from "../lib/round-history";
import { bidWords } from "../lib/face-words";
import { historySlipVariants } from "./table-variants";

interface HistoryBidLineProps {
  bid: HistoryBid;
  nameOf: (player: string) => string;
  latest: boolean;
}

export function HistoryBidLine({ bid, nameOf, latest }: HistoryBidLineProps) {
  const calm = useCalmMotion();
  return (
    <motion.li
      initial={calm ? false : { opacity: 0, x: -14, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={cn(
        "flex items-center gap-2",
        historySlipVariants(),
        latest && "bg-seat-yellow text-seat-yellow-foreground"
      )}
    >
      <span className="min-w-0 truncate">{tableCopy.historyBidder(nameOf(bid.player))}</span>
      <span className="sr-only">{bidWords(bid)}</span>
      <span aria-hidden className="ml-auto flex shrink-0 items-center gap-1.5 font-game">
        {tableCopy.timesMark(bid.quantity)}
        {isValidFace(bid.face) ? <DieFace face={bid.face} className="size-6" /> : null}
      </span>
    </motion.li>
  );
}
