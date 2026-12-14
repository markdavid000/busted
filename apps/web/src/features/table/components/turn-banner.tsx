"use client";

import { cn } from "cn";
import { Appear } from "@/components/shared/appear";
import { badgeVariants } from "./table-variants";

interface TurnBannerProps {
  line: string | null;
  quiet: boolean;
  className?: string;
}

export function TurnBanner({ line, quiet, className }: TurnBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center", !quiet && "min-h-12", className)}
    >
      {line && quiet ? <span className="sr-only">{line}</span> : null}
      <Appear show={line !== null && !quiet} swapKey={line ?? ""} inline pop>
        <span
          className={cn(badgeVariants(), "h-11 rounded-full px-5 text-center font-game text-lg")}
        >
          {line}
        </span>
      </Appear>
    </div>
  );
}
