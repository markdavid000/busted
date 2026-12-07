"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import { DieFace } from "@/components/shared/die";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import type { Face } from "@busted/game";
import type { SeatPlacement } from "../../../lib/seat-layout";
import { spot } from "./board-spot";

const ROW_PULL = 0.6;

interface DiceRowProps {
  faces: readonly Face[];
  counting?: readonly boolean[];
  seat: SeatPlacement;
  attribute: "data-thrown" | "data-revealed";
}

export function DiceRow({ faces, counting, seat, attribute }: DiceRowProps) {
  const calm = useCalmMotion();
  return (
    <div
      {...{ [attribute]: seat.side }}
      style={spot(seat, ROW_PULL)}
      className="absolute flex -translate-x-1/2 -translate-y-1/2 gap-1"
    >
      {faces.map((face, index) => (
        <motion.span
          key={index}
          data-face={face}
          data-counting={counting ? String(counting[index] ?? false) : undefined}
          initial={calm ? { opacity: 0 } : { rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          transition={calm ? { duration: 0.18 } : { duration: 0.35, delay: index * 0.06 }}
          className={cn(
            "rounded-[24%]",
            counting?.[index] &&
              "shadow-[0_0_14px_var(--color-pattern-accent)] ring-3 ring-pattern-accent"
          )}
        >
          <DieFace face={face} className="size-[min(7cqw,2.4rem)]" />
        </motion.span>
      ))}
    </div>
  );
}
