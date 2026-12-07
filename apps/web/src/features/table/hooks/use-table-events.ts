"use client";

import { bluffAbi, chipFaucetAbi } from "@busted/contracts";
import { getAddress } from "viem";
import { usePublicClient, useWatchContractEvent } from "wagmi";
import { contracts, gameChain } from "@/config/chain";
import { usePageVisible } from "@/hooks/use-page-visible";
import { sameAddress } from "@busted/game";
import { seeBlock } from "@/lib/block-clock";
import { notify } from "@/lib/notify";
import { plainName } from "@/lib/player-tag";
import { tableCopy } from "../copy";
import { type GameEnding, toGameEnding } from "../lib/game-end";
import { type TableEvent, noticeFor } from "../lib/notices";
import {
  type BluffEvent,
  type PlacedBid,
  type RoundResult,
  isForTable,
  toPlacedBid,
  toRoundResult,
  toTableEvent,
} from "../lib/table-events";

interface WatchedPlace {
  blockNumber: bigint | null;
  logIndex: number | null;
  transactionHash: string | null;
}

export function useTableEvents({
  id,
  me,
  host,
  nameOf,
  departing = false,
  waiting = false,
  onBidPlaced,
  onRoundSettled,
  onGameEnded,
}: {
  id: bigint;
  me: string | undefined;
  host?: string;
  nameOf: (address: string) => string | null;
  departing?: boolean;
  waiting?: boolean;
  onBidPlaced?: (bid: PlacedBid) => void;
  onRoundSettled?: (result: RoundResult) => void;
  onGameEnded?: (ending: GameEnding) => void;
}) {
  const client = usePublicClient({ chainId: gameChain.id });
  const visible = usePageVisible();

  async function lookUp(address: string): Promise<string> {
    try {
      if (!client) throw new Error("No connection to read a player's name.");
      const nickname = await client.readContract({
        address: contracts.faucet,
        abi: chipFaucetAbi,
        functionName: "nicknameOf",
        args: [getAddress(address)],
      });
      return plainName(nickname, tableCopy.unnamed);
    } catch (error) {
      console.error("A player's name could not be read for a notice.", error);
      return tableCopy.unnamed;
    }
  }

  function show(pending: { event: TableEvent; key: string; tableHost?: string }[]) {
    const unknown = new Set<string>();
    for (const { event } of pending) {
      const named = event.args.player ?? event.args.host;
      if (named && !sameAddress(named, me) && nameOf(named) === null) {
        unknown.add(named.toLowerCase());
      }
    }
    const announce = (looked: Map<string, string>) => {
      const name = (address: string) =>
        nameOf(address) ?? looked.get(address.toLowerCase()) ?? tableCopy.unnamed;
      for (const { event, key, tableHost } of pending) {
        if (departing && event.eventName === "TableCancelled") continue;
        const words = noticeFor(event, me, name, tableHost, waiting);
        if (words) notify.info(words, { id: key });
      }
    };
    if (unknown.size === 0) {
      announce(new Map());
      return;
    }
    void Promise.all(
      [...unknown].map(async (address) => [address, await lookUp(address)] as const)
    ).then((found) => announce(new Map(found)));
  }

  function handle(logs: readonly (BluffEvent & WatchedPlace)[]) {
    let tableHost = host;
    const pending: { event: TableEvent; key: string; tableHost?: string }[] = [];
    for (const log of logs) {
      if (!isForTable(log, id)) continue;
      if (log.eventName === "HostChanged" && log.args.host) tableHost = log.args.host;
      if (log.blockNumber !== null) seeBlock(log.blockNumber);
      if (log.eventName === "BidPlaced") {
        const bid = toPlacedBid(log.args);
        if (bid) onBidPlaced?.(bid);
      }
      if (log.eventName === "RoundSettled") {
        const result = toRoundResult(log.args);
        if (result) onRoundSettled?.(result);
      }
      if (log.eventName === "GameEnded") {
        const ending = toGameEnding(log.args);
        if (ending) onGameEnded?.(ending);
      }
      pending.push({
        event: toTableEvent(log),
        key: `table-${log.transactionHash}-${log.logIndex}`,
        tableHost,
      });
    }
    show(pending);
  }

  useWatchContractEvent({
    address: contracts.bluff,
    abi: bluffAbi,
    chainId: gameChain.id,
    enabled: visible,
    onLogs: handle,
  });
}
