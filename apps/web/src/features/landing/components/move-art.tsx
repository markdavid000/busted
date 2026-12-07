import type { ReactNode } from "react";
import { DieFace } from "@/components/shared/die";
import { GameIcon } from "@/components/shared/game-icon";
import { landingCopy } from "../copy";

function RollArt() {
  return (
    <span aria-hidden className="flex gap-1.5">
      <DieFace face={2} className="size-8" />
      <DieFace face={5} className="size-8" />
      <DieFace face={3} className="size-8" />
    </span>
  );
}

function BidArt() {
  return (
    <span
      role="img"
      aria-label={landingCopy.bidExample}
      className="flex w-fit items-center gap-1.5 rounded-full border-2 border-seat-yellow-edge bg-seat-yellow py-1 pr-1.5 pl-3 font-game text-lg leading-none text-seat-yellow-foreground shadow-[0_3px_0_0_var(--color-seat-yellow-edge)]"
    >
      <span aria-hidden>{landingCopy.bidQuantity}</span>
      <DieFace face={5} className="size-7" />
    </span>
  );
}

function CallArt() {
  return <GameIcon name="megaphone" size={40} />;
}

export const MOVE_ART: readonly ReactNode[] = [
  <RollArt key="roll" />,
  <BidArt key="bid" />,
  <CallArt key="call" />,
];
