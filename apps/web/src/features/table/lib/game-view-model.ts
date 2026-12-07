import { type Bid, type Seat, type Table, isValidFace, sameAddress } from "@busted/game";
import { isComputerPlayer } from "@/lib/computer-players";
import type { HistoryBid } from "./round-history";
import { type RevealedSeat, revealedBySeat } from "./reveal";
import type { RoundResult } from "./table-events";

export interface RevealSnapshot {
  round: number;
  counts: number[];
  bidder: number | null;
  caller: number | null;
  bidderPlayer: string | null;
  callerPlayer: string | null;
  seenAt: bigint;
}

export function revealSnapshot(table: Table, seenAt: bigint): RevealSnapshot {
  return {
    seenAt,
    round: table.round,
    counts: table.seats.map((seat) => (seat.isActive ? seat.dice : 0)),
    bidder: table.bid?.bidder ?? null,
    caller: table.caller,
    bidderPlayer: table.bid ? (table.seats[table.bid.bidder]?.player ?? null) : null,
    callerPlayer: table.caller === null ? null : (table.seats[table.caller]?.player ?? null),
  };
}

export interface RevealRow {
  seat: number;
  name: string;
  isMe: boolean;
  faces: RevealedSeat["faces"];
  counting: boolean[];
  matches: number;
  role: "bidder" | "caller" | null;
}

export interface RevealView {
  outcome: "holds" | "caught";
  quantity: number;
  face: number;
  count: number;
  loserName: string;
  loserIsMe: boolean;
  rows: RevealRow[];
}

interface RevealViewInput {
  result: RoundResult | null;
  snapshot: RevealSnapshot | null;
  me: string | undefined;
  mySeat: number;
  nameOf: (address: string) => string;
  nameOfSeat: (seat: number) => string;
}

export function revealView({ result, snapshot, me, mySeat, nameOf, nameOfSeat }: RevealViewInput): {
  reveal: RevealView | null;
  revealedDice: (RevealedSeat | null)[] | null;
} {
  if (result === null) return { reveal: null, revealedDice: null };
  const matching = snapshot?.round === result.round ? snapshot : null;
  const revealedDice =
    matching !== null && isValidFace(result.face)
      ? revealedBySeat(result.faces, matching.counts, result.face)
      : null;
  const roleOf = (seat: number) => {
    if (seat === matching?.bidder) return "bidder" as const;
    if (seat === matching?.caller) return "caller" as const;
    return null;
  };
  return {
    revealedDice,
    reveal: {
      outcome: result.count >= result.quantity ? "holds" : "caught",
      quantity: result.quantity,
      face: result.face,
      count: result.count,
      loserName: nameOf(result.loser),
      loserIsMe: sameAddress(result.loser, me),
      rows: (revealedDice ?? []).flatMap((row, seat) =>
        row
          ? [
              {
                seat,
                name: nameOfSeat(seat),
                isMe: seat === mySeat,
                faces: row.faces,
                counting: row.counting,
                matches: row.counting.filter(Boolean).length,
                role: roleOf(seat),
              },
            ]
          : []
      ),
    },
  };
}

export interface GameSeat extends Seat {
  isMe: boolean;
  isTurn: boolean;
  lastBid: Bid | null;
  isComputer: boolean;
  name: string;
  avatarSrc: string | undefined;
}

interface GameSeatsInput {
  table: Table;
  mySeat: number;
  turnPaused: boolean;
  myTurnHeld: boolean;
  myPendingBid: Bid | null;
  liveBids: Readonly<Partial<Record<string, Bid>>>;
  chainBids: readonly HistoryBid[];
  nameOf: (address: string) => string;
  avatarOf: (address: string) => string | undefined;
}

function chainBidOf(chainBids: readonly HistoryBid[], player: string): Bid | undefined {
  const found = chainBids.findLast((bid) => sameAddress(bid.player, player));
  return found && isValidFace(found.face)
    ? { quantity: found.quantity, face: found.face }
    : undefined;
}

export function gameSeats({
  table,
  mySeat,
  turnPaused,
  myTurnHeld,
  myPendingBid,
  liveBids,
  chainBids,
  nameOf,
  avatarOf,
}: GameSeatsInput): GameSeat[] {
  const lastBidOf = (player: string, seat: number): Bid | null =>
    liveBids[player.toLowerCase()] ??
    chainBidOf(chainBids, player) ??
    (table.bid && table.bid.bidder === seat ? table.bid : null);
  return table.seats.map((seat, index) => {
    const isMe = index === mySeat;
    return {
      ...seat,
      isMe,
      isTurn:
        table.status === "playing" && index === table.turn && !turnPaused && !(isMe && myTurnHeld),
      lastBid: isMe && myPendingBid ? myPendingBid : lastBidOf(seat.player, index),
      isComputer: isComputerPlayer(seat.player),
      name: nameOf(seat.player),
      avatarSrc: avatarOf(seat.player),
    };
  });
}
