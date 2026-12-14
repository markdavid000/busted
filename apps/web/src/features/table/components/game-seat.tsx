"use client";

import type { Bid } from "@busted/game";
import { cn } from "cn";
import { AnimatePresence } from "motion/react";
import { Appear } from "@/components/shared/appear";
import { Avatar } from "@/components/shared/avatar";
import { tableCopy } from "../copy";
import { useHeldDice } from "../hooks/use-held-dice";
import type { OwnDice } from "../hooks/use-own-dice";
import type { BidSide, SeatSize } from "../types";
import { BidPill } from "./bid-pill";
import { ComputerTag } from "./computer-tag";
import { LostDie } from "./lost-die";
import { SeatDice } from "./seat-dice";
import { TurnRing } from "./turn-ring";

const AVATAR_SIZE: Record<SeatSize, number> = { full: 52, tight: 44, compact: 32 };
const AVATAR_PLACEHOLDER: Record<SeatSize, string> = {
  full: "size-13",
  tight: "size-11",
  compact: "size-8",
};

interface GameSeatProps {
  name: string;
  avatarSrc: string | undefined;
  isMe: boolean;
  isComputer: boolean;
  dice: number;
  isActive: boolean;
  isTurn: boolean;
  turnFraction: number;
  lastBid: Bid | null;
  ownDice: OwnDice | null;
  matching: readonly boolean[] | null;
  holdDice: boolean;
  size?: SeatSize;
  bidSide?: BidSide;
  layout?: "stacked" | "row" | "centered" | "pile";
}

export function GameSeat({
  name,
  avatarSrc,
  isMe,
  isComputer,
  dice,
  isActive,
  isTurn,
  turnFraction,
  lastBid,
  ownDice,
  matching,
  holdDice,
  size = "full",
  bidSide = "right",
  layout = "stacked",
}: GameSeatProps) {
  const { diceShown, ownShown, lost, lostSeen } = useHeldDice(dice, ownDice, holdDice);
  const compact = size === "compact";
  const shown = isMe ? tableCopy.you : name;
  const state = !isActive ? tableCopy.out : tableCopy.diceLeft(diceShown);
  const bidAppear = (className?: string) => (
    <Appear
      show={lastBid !== null}
      swapKey={lastBid ? `${lastBid.quantity}-${lastBid.face}` : ""}
      inline
      className={className}
    >
      {lastBid ? (
        <span data-seat-bid>
          <BidPill bid={lastBid} owner={shown} compact={compact} />
        </span>
      ) : null}
    </Appear>
  );
  return (
    <figure
      aria-label={[
        shown,
        isComputer ? tableCopy.computer : null,
        state,
        isTurn ? tableCopy.thinking : null,
      ]
        .filter(Boolean)
        .join(", ")}
      className={cn(
        layout === "row" ? "flex flex-row items-center gap-2" : "flex flex-col gap-1",
        layout === "stacked" && (compact ? "items-start" : "items-center"),
        (layout === "centered" || layout === "pile") && "items-center",
        !isActive && "opacity-50 grayscale"
      )}
    >
      <span data-seat-top className={cn("relative", compact && "flex items-center gap-0.5")}>
        <span className="relative">
          <Appear
            show={isMe && isTurn}
            inline
            pop
            className="absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 phone:hidden"
          >
            <span className="block rounded-full border-2 border-seat-yellow-edge bg-seat-yellow px-3 py-1 font-game text-sm leading-none whitespace-nowrap text-seat-yellow-foreground shadow-[0_3px_0_0_var(--color-seat-yellow-edge)]">
              {tableCopy.yourTurnTag}
            </span>
          </Appear>
          <TurnRing active={isTurn} fraction={turnFraction}>
            {avatarSrc ? (
              <Avatar
                src={avatarSrc}
                size={AVATAR_SIZE[size]}
                className={cn(isMe && "ring-2 ring-seat-yellow")}
              />
            ) : (
              <span
                aria-hidden
                className={cn(
                  "block animate-pulse rounded-full bg-muted calm:animate-none",
                  AVATAR_PLACEHOLDER[size]
                )}
              />
            )}
          </TurnRing>
          {compact && isComputer ? (
            <span className="absolute -bottom-1.5 left-1/2 z-10 -translate-x-1/2">
              <ComputerTag small />
            </span>
          ) : null}
          {compact && layout !== "centered" && layout !== "pile"
            ? null
            : bidAppear(
                cn(
                  "absolute top-1/2 z-10 -translate-y-1/2",
                  bidSide === "left" ? "right-full mr-1.5" : "left-full ml-1.5"
                )
              )}
        </span>
        {compact && layout !== "centered" && layout !== "pile" ? (
          <span className={cn("flex", layout === "stacked" && "w-11")}>{bidAppear()}</span>
        ) : null}
      </span>
      <span
        className={cn(
          layout === "row" && "flex flex-col items-start gap-2.5",
          layout === "centered" && "flex items-center gap-1.5",
          layout === "pile" && "flex flex-col items-center gap-1",
          layout === "stacked" && "contents"
        )}
      >
        <figcaption
          className={cn(
            "truncate font-game leading-tight",
            compact
              ? "max-w-20 text-xs phone:max-w-28 phone:@max-[44rem]:max-w-16"
              : "max-w-28 text-sm"
          )}
        >
          {shown || (
            <span
              data-name-loading
              className="inline-block h-[1em] w-16 animate-pulse rounded bg-muted align-middle calm:animate-none"
            />
          )}
        </figcaption>
        {isComputer && !compact ? <ComputerTag /> : null}
        <span
          className={cn(
            compact && layout !== "row" && "flex h-7 items-center",
            layout === "row" && "flex items-center"
          )}
        >
          <span className="relative">
            {isActive ? (
              <SeatDice dice={diceShown} ownDice={ownShown} matching={matching} size={size} />
            ) : null}
            <AnimatePresence>
              {lost > 0 ? <LostDie key={lost} onDone={lostSeen} /> : null}
            </AnimatePresence>
          </span>
        </span>
      </span>
    </figure>
  );
}
