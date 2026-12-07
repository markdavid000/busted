import type { QueryKey } from "@tanstack/react-query";
import type { Address } from "viem";
import type { GameLogMemory } from "./lib/remembered-games";

export const tableKeys = {
  roundHistory: (id: bigint, round: number, bidKey: string) =>
    ["table", "history", id.toString(), round, bidKey] as const,
  roundResult: (id: bigint, round: number, fromBlock: bigint) =>
    ["table", "round-result", id.toString(), round, fromBlock.toString()] as const,
  gameEnd: (id: bigint, seenAt: bigint) =>
    ["table", "game-end", id.toString(), seenAt.toString()] as const,
  gameLog: (player: Address | undefined) => ["table", "game-log", player] as const,
  gameHistory: (player: Address | undefined, memory: GameLogMemory | undefined, shown: number) =>
    ["table", "game-history", player, memory, shown] as const,
};

export function gameHistoryPlayer(queryKey: QueryKey): unknown {
  return queryKey[2];
}
