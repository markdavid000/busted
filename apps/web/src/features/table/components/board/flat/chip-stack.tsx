import { cn } from "cn";
import type { SeatColor } from "../../../lib/seat-layout";
import { seatFillVariants } from "../../table-variants";

const STACK_SHOWN = 5;

interface ChipStackProps {
  color: SeatColor;
  count: number;
  place: string;
}

export function ChipStack({ color, count, place }: ChipStackProps) {
  return (
    <div
      data-chip-stack
      className={cn("absolute size-[7%] -translate-x-1/2 -translate-y-1/2", place)}
    >
      {Array.from({ length: Math.min(count, STACK_SHOWN) }, (_, level) => (
        <span
          key={level}
          style={{ transform: `translateY(${-level * 18}%)` }}
          className={cn("absolute inset-0 rounded-full border-2", seatFillVariants({ color }))}
        />
      ))}
    </div>
  );
}
