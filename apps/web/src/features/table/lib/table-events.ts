import type { bluffAbi } from "@busted/contracts";
import type { ContractEventArgsFromTopics, ContractEventName } from "viem";
import type { TableEvent } from "./notices";

type BluffAbi = typeof bluffAbi;

export type BluffEventName = ContractEventName<BluffAbi>;

export type BluffEventArgs<Name extends BluffEventName> = ContractEventArgsFromTopics<
  BluffAbi,
  Name,
  false
>;

export type BluffEvent = {
  [Name in BluffEventName]: { eventName: Name; args: BluffEventArgs<Name> };
}[BluffEventName];

export interface PlacedBid {
  round: number;
  player: string;
  quantity: number;
  face: number;
}

export interface RoundResult {
  round: number;
  face: number;
  quantity: number;
  count: number;
  loser: string;
  faces: number[];
}

export function isForTable(event: BluffEvent, id: bigint): boolean {
  return "id" in event.args && event.args.id === id;
}

export function toPlacedBid({
  round,
  player,
  quantity,
  face,
}: BluffEventArgs<"BidPlaced">): PlacedBid | null {
  if (round === undefined || player === undefined || quantity === undefined || face === undefined) {
    return null;
  }
  return { round, player, quantity, face };
}

export function toRoundResult({
  round,
  face,
  quantity,
  count,
  loser,
  revealedFaces,
}: BluffEventArgs<"RoundSettled">): RoundResult | null {
  if (
    round === undefined ||
    face === undefined ||
    quantity === undefined ||
    count === undefined ||
    loser === undefined ||
    revealedFaces === undefined
  ) {
    return null;
  }
  return { round, face, quantity, count, loser, faces: [...revealedFaces] };
}

export function toTableEvent(event: BluffEvent): TableEvent {
  const { args } = event;
  return {
    eventName: event.eventName,
    args: {
      player: "player" in args ? args.player : undefined,
      host: "host" in args ? args.host : undefined,
      ready: "ready" in args ? args.ready : undefined,
    },
  };
}
