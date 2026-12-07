import { formatChips } from "@/lib/chips";
import { tableCopy } from "../copy";
import type { GameOutcome } from "./game-log";

const DATE = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function startedLabel(startedAt: number): string {
  return tableCopy.pastStarted(DATE.format(new Date(startedAt)));
}

export function chipsLabel(chips: GameOutcome["chips"]): string | null {
  if (chips === null) return null;
  if (chips > 0n) return tableCopy.pastChipsUp(formatChips(chips));
  if (chips < 0n) return tableCopy.pastChipsDown(formatChips(-chips));
  return tableCopy.pastChipsEven;
}
