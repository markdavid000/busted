"use client";

import { motion } from "motion/react";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import { useSoundOn } from "@/hooks/use-sound-on";
import { HiddenDie } from "./hidden-die";

interface LostDieProps {
  onDone: () => void;
}

export function LostDie({ onDone }: LostDieProps) {
  const calm = useCalmMotion();
  useSoundOn("thud", 1);
  return (
    <motion.span
      aria-hidden
      data-lost-die
      initial={{ opacity: 1, scale: 1.4, x: 0, y: 0, rotate: 0 }}
      animate={
        calm
          ? { opacity: [1, 1, 0], scale: [1.4, 1.2, 0.6] }
          : { x: [0, 60, 150], y: [0, -40, 70], rotate: [0, 200, 520], opacity: [1, 1, 0] }
      }
      transition={calm ? { duration: 1.1 } : { duration: 1.2, ease: "easeIn" }}
      onAnimationComplete={onDone}
      className="pointer-events-none absolute top-1/2 left-1/2 z-20 -mt-4 -ml-4"
    >
      <HiddenDie className="size-8 text-sm" />
    </motion.span>
  );
}
