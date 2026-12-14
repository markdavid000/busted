"use client";

import { cva } from "class-variance-authority";
import { cn } from "cn";
import { motion } from "motion/react";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import type { NoticeKind } from "@/lib/notify";
import type { ReactNode } from "react";
import { GameIcon, type GameIconName } from "./game-icon";
import { PatternBand } from "./pattern-band";

const toneOf = cva("flex h-full w-2 shrink-0 rounded-l-xl", {
  variants: {
    kind: {
      loading: "bg-accent",
      success: "bg-success",
      info: "bg-seat-blue",
      error: "bg-destructive",
    },
  },
});

interface ToastTileProps {
  kind: NoticeKind;
  title: ReactNode;
  icon?: GameIconName;
  action?: ReactNode;
}

export function ToastTile({ kind, title, icon, action }: ToastTileProps) {
  const calm = useCalmMotion();
  return (
    <motion.div
      role={kind === "error" ? "alert" : "status"}
      layout
      initial={calm ? { opacity: 0 } : { opacity: 0, y: -40, rotateX: 40, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      exit={calm ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.95 }}
      transition={calm ? { duration: 0.15 } : { type: "spring", stiffness: 420, damping: 26 }}
      className={cn(
        "flex w-full max-w-sm overflow-hidden rounded-xl border-2 border-toast-edge bg-toast text-toast-foreground",
        "shadow-[0_5px_0_0_var(--color-toast-edge),0_16px_24px_-10px_rgb(0_0_0/0.55)]"
      )}
    >
      <span aria-hidden className={toneOf({ kind })} />
      <div className="flex flex-1 flex-col gap-2 p-3 phone:gap-0 phone:px-2.5 phone:py-1.5 phone-upright:gap-0 phone-upright:px-2.5 phone-upright:py-1.5">
        <PatternBand className="h-2 w-full opacity-70 phone:hidden phone-upright:hidden" />
        <div className="flex items-center justify-between gap-3 phone:gap-2 phone-upright:gap-2">
          {icon && <GameIcon name={icon} size={30} />}
          <p className="flex-1 font-game text-base phone:text-sm phone:leading-snug phone-upright:text-sm phone-upright:leading-snug">
            {title}
          </p>
          {action}
        </div>
      </div>
    </motion.div>
  );
}
