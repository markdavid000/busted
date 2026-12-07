"use client";

import { motion } from "motion/react";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import type { SeatPlacement } from "../../../lib/seat-layout";
import { spot } from "./board-spot";

interface CupProps {
  seat: SeatPlacement;
  state: "still" | "shaking" | "lifted";
}

export function Cup({ seat, state }: CupProps) {
  const calm = useCalmMotion();
  return (
    <motion.div
      data-cup={state}
      data-side={seat.side}
      data-color={seat.color}
      style={spot(seat)}
      animate={
        state === "lifted"
          ? { y: calm ? 0 : -18, opacity: 0.45, rotate: 0 }
          : state === "shaking" && !calm
            ? { y: 0, opacity: 1, rotate: [0, -9, 8, -6, 5, 0] }
            : { y: 0, opacity: 1, rotate: 0 }
      }
      transition={
        state === "shaking" && !calm
          ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
          : { duration: calm ? 0.18 : 0.3 }
      }
      className="absolute size-[17%] -translate-x-1/2 -translate-y-1/2"
    >
      <span className="block size-full rounded-full border-4 border-board-edge bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--color-pattern-accent)_70%,white),var(--color-pattern-accent)_55%,color-mix(in_oklab,var(--color-pattern-accent)_55%,var(--color-board-edge)))] shadow-[0_6px_0_0_var(--color-board-edge),0_12px_18px_-6px_rgb(0_0_0/0.5)]">
        <span className="absolute inset-[22%] rounded-full border-2 border-dashed border-board-edge/60" />
      </span>
    </motion.div>
  );
}
