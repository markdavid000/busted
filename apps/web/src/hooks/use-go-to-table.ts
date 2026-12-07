"use client";

import { bluffAbi } from "@busted/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateBalanceQueries } from "@zama-fhe/sdk/query";
import { useRouter } from "next/navigation";
import { useChainId, useConfig } from "wagmi";
import { hashFn, readContractQueryOptions } from "wagmi/query";
import { contracts } from "@/config/chain";
import { invalidateSeatReads } from "@/lib/contract-reads";
import { createStore } from "@/lib/create-store";
import { tablePath } from "@/lib/table-links";
import { useStore } from "./use-store";

const heading = createStore<bigint | null>(null);
const seatsBeingTaken = createStore(0);

export async function takeSeatWhileHere(
  take: () => Promise<bigint>,
  stillHere: () => boolean
): Promise<bigint> {
  seatsBeingTaken.set(seatsBeingTaken.get() + 1);
  try {
    const id = await take();
    if (stillHere()) heading.set(id);
    return id;
  } finally {
    seatsBeingTaken.set(seatsBeingTaken.get() - 1);
  }
}

export function useTakingSeat(): boolean {
  return useStore(seatsBeingTaken, 0) > 0;
}

export function headToTable(id: bigint) {
  heading.set(id);
}

export function stopHeadingTo(id: bigint) {
  if (heading.get() === id) heading.set(null);
}

export function arriveAtTable() {
  heading.set(null);
}

export function useHeadingTo(): bigint | null {
  return useStore(heading, null);
}

export function useGoToTable() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const config = useConfig();
  const chainId = useChainId();
  return async (id: bigint) => {
    headToTable(id);
    await queryClient.prefetchQuery({
      ...readContractQueryOptions(config, {
        address: contracts.bluff,
        abi: bluffAbi,
        functionName: "getTable",
        args: [id],
        chainId,
      }),
      queryKeyHashFn: hashFn,
    });
    router.push(tablePath(id));
  };
}

export function useGoToNewSeat() {
  const queryClient = useQueryClient();
  const goToTable = useGoToTable();
  return (id: bigint) => {
    invalidateBalanceQueries(queryClient, contracts.chips);
    void goToTable(id).then(() => invalidateSeatReads(queryClient));
  };
}
