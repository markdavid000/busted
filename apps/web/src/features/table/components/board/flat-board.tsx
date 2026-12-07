"use client";

import { cn } from "cn";
import type { ThrowState } from "../../hooks/use-dice-throw";
import { cupMotion } from "../../lib/cup-motion";
import type { RevealedSeat } from "../../lib/reveal";
import { CORNERS, CORNER_COLORS, type Corner, type SeatPlacement } from "../../lib/seat-layout";
import { ChipStack } from "./flat/chip-stack";
import { Cup } from "./flat/cup";
import { DiceRow } from "./flat/dice-row";
import { seatFillVariants } from "../table-variants";

const CORNER_PLACES: Record<Corner, string> = {
  "near-left": "bottom-[6%] left-[6%]",
  "far-left": "top-[6%] left-[6%]",
  "far-right": "top-[6%] right-[6%]",
  "near-right": "right-[6%] bottom-[6%]",
};

const POT_SPOTS = [
  "left-[44%] top-[56%]",
  "left-[56%] top-[44%]",
  "left-[44%] top-[44%]",
  "left-[56%] top-[56%]",
];
interface FlatBoardProps {
  seats: SeatPlacement[];
  throwState: ThrowState;
  chipsEach: number;
  revealed: boolean;
  revealedDice?: readonly (RevealedSeat | null)[] | null;
  ownSeat?: number | null;
  othersShaking?: boolean;
  label: string;
}

export function FlatBoard({
  seats,
  throwState,
  chipsEach,
  revealed,
  revealedDice = null,
  ownSeat = 0,
  othersShaking = false,
  label,
}: FlatBoardProps) {
  const own = ownSeat === null ? undefined : seats[ownSeat];
  return (
    <div
      role="img"
      aria-label={label}
      className="[container-type:inline-size] aspect-square w-full p-[4%]"
    >
      <div
        aria-hidden
        className="relative size-full rounded-[5%] border-[min(2.5cqw,14px)] border-board-edge bg-board shadow-[inset_0_0_0_3px_rgb(0_0_0/0.25),0_6px_0_0_var(--color-board-edge),0_14px_20px_-12px_rgb(0_0_0/0.5)]"
      >
        {CORNERS.map((corner) => (
          <span
            key={corner}
            className={cn(
              "absolute size-[13%] rounded-md border-2 opacity-90",
              seatFillVariants({ color: CORNER_COLORS[corner] }),
              CORNER_PLACES[corner]
            )}
          />
        ))}
        <span className="absolute top-1/2 left-1/2 size-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-pattern-accent/80" />
        {chipsEach > 0
          ? seats.map((seat, index) => (
              <ChipStack
                key={seat.color}
                color={seat.color}
                count={chipsEach}
                place={POT_SPOTS[index] ?? POT_SPOTS[0] ?? ""}
              />
            ))
          : null}
        {seats.map((seat, index) => {
          const motion = cupMotion({
            index,
            ownSeat,
            throwKind: throwState.kind,
            revealed,
            othersShaking,
          });
          return (
            <Cup
              key={seat.side}
              seat={seat}
              state={motion.lifted ? "lifted" : motion.shaking ? "shaking" : "still"}
            />
          );
        })}
        {revealedDice?.map((row, index) => {
          const seat = seats[index];
          return row && seat ? (
            <DiceRow
              key={seat.side}
              seat={seat}
              faces={row.faces}
              counting={row.counting}
              attribute="data-revealed"
            />
          ) : null;
        })}
        {throwState.kind === "rolling" && !revealedDice && own ? (
          <DiceRow
            seat={own}
            faces={throwState.result.dice.map((die) => die.landedFace)}
            attribute="data-thrown"
          />
        ) : null}
      </div>
    </div>
  );
}
