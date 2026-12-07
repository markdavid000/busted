import { sameAddress } from "@busted/game";
import type { BluffEvent } from "./table-events";

export interface HistoryBid {
  player: string;
  quantity: number;
  face: number;
}

export type RoundEnd =
  { kind: "called"; holds: boolean; loser: string } | { kind: "timeout"; player: string };

export interface HistoryRound {
  round: number;
  bids: HistoryBid[];
  end: RoundEnd | null;
}

export function roundHistory(events: readonly BluffEvent[]): HistoryRound[] {
  let rounds: HistoryRound[] = [];
  for (const event of events) {
    if (event.eventName === "GameStarted") {
      rounds = [];
      continue;
    }
    const current = rounds.at(-1);
    if (event.eventName === "RoundStarted") {
      const { round } = event.args;
      if (round !== undefined) rounds.push({ round, bids: [], end: null });
      continue;
    }
    if (!current || current.end) continue;
    if (event.eventName === "BidPlaced") {
      const { round, player, quantity, face } = event.args;
      if (round === current.round && player && quantity !== undefined && face !== undefined) {
        current.bids.push({ player, quantity, face });
      }
    } else if (event.eventName === "RoundSettled") {
      const { quantity, count, loser } = event.args;
      if (quantity !== undefined && count !== undefined && loser) {
        current.end = { kind: "called", holds: count >= quantity, loser };
      }
    } else if (event.eventName === "TurnTimedOut") {
      const { player } = event.args;
      if (player) current.end = { kind: "timeout", player };
    }
  }
  return rounds.reverse();
}

function sameBid(a: HistoryBid, b: HistoryBid): boolean {
  return sameAddress(a.player, b.player) && a.quantity === b.quantity && a.face === b.face;
}

export function withCurrentBid(
  rounds: readonly HistoryRound[],
  round: number,
  bid: HistoryBid | null
): HistoryRound[] {
  const [latest, ...older] = rounds;
  if (latest && round < latest.round) return [...rounds];
  const current: HistoryRound = latest?.round === round ? latest : { round, bids: [], end: null };
  const rest = latest?.round === round ? older : rounds;
  const last = current.bids.at(-1);
  const bids = bid && !(last && sameBid(last, bid)) ? [...current.bids, bid] : current.bids;
  if (current === latest && bids === current.bids) return [...rounds];
  return [{ ...current, bids }, ...rest];
}
