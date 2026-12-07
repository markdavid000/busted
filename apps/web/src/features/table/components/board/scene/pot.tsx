"use client";

import type { ThemeColors } from "@/hooks/use-theme-colors";
import type { SeatPlacement } from "../../../lib/seat-layout";
import { ChipStack } from "./chip-stack";

const POT_OFFSETS: [number, number][] = [
  [-0.32, 0.32],
  [-0.32, -0.32],
  [0.32, -0.32],
  [0.32, 0.32],
];

interface PotProps {
  colors: ThemeColors;
  seats: SeatPlacement[];
  chipsEach: number;
}

export function Pot({ colors, seats, chipsEach }: PotProps) {
  return (
    <group>
      {seats.map((seat, index) => (
        <ChipStack
          key={seat.color}
          colors={colors}
          color={seat.color}
          count={chipsEach}
          offset={POT_OFFSETS[index]}
        />
      ))}
    </group>
  );
}
