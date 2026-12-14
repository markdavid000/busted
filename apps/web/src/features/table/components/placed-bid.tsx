"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import { DieFace } from "@/components/shared/die";
import type { Bid } from "@busted/game";
import { tableCopy } from "../copy";

const RAISED =
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_4px_0_0_var(--color-seat-yellow-edge),0_8px_14px_-6px_rgb(0_0_0/0.4)]";

interface PlacedBidProps {
  bid: Bid;
  bidderName: string | null;
}

export function PlacedBid({ bid, bidderName }: PlacedBidProps) {
  const calm = useCalmMotion();
  return (
    <span className="relative inline-flex">
      <motion.span
        key={`${bid.quantity}-${bid.face}`}
        initial={calm ? false : { scale: 1.35, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 16 }}
        className={cn(
          "inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-seat-yellow-edge bg-seat-yellow pr-2 pl-3 text-seat-yellow-foreground phone:h-8 phone:gap-1.5 phone:rounded-xl phone:pr-1 phone:pl-2",
          RAISED
        )}
      >
        <span aria-hidden className="flex flex-col leading-none">
          <span className="text-[0.65rem] font-bold tracking-wider uppercase opacity-80 phone:text-[0.5rem]">
            {tableCopy.currentBidIs}
          </span>
          {bidderName ? (
            <span className="max-w-20 truncate font-game text-xs phone:max-w-[6ch] phone:text-[0.65rem]">
              {bidderName}
            </span>
          ) : null}
        </span>
        <span aria-hidden className="font-heading text-2xl leading-none phone:text-base">
          {tableCopy.timesMark(bid.quantity)}
        </span>
        <DieFace face={bid.face} className="size-8 phone:size-6" />
      </motion.span>
    </span>
  );
}
