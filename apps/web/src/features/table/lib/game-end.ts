import type { BluffEventArgs } from "./table-events";

type EndReason = "last-standing" | "clock" | "others-left" | "stuck";

export interface GameEnding {
  reason: EndReason;
  winners: readonly string[];
}

const REASONS = new Map<number, EndReason>([
  [0, "last-standing"],
  [1, "clock"],
  [2, "others-left"],
  [3, "stuck"],
]);

export function toGameEnding({ reason, winners }: BluffEventArgs<"GameEnded">): GameEnding | null {
  const ending = reason === undefined ? undefined : REASONS.get(reason);
  if (ending === undefined || winners === undefined) return null;
  return { reason: ending, winners };
}
