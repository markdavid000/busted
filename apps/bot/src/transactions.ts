import type { Hex } from "viem";
import { MoveRefused, MoveReverted } from "./chain-errors";
import { revertName } from "./revert";

export interface Receipts {
  waitForTransactionReceipt(args: {
    hash: Hex;
  }): Promise<{ status: "success" | "reverted"; blockNumber: bigint }>;
}

export async function confirmed(receipts: Receipts, hash: Hex): Promise<{ blockNumber: bigint }> {
  const receipt = await receipts.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new MoveReverted(hash);
  return { blockNumber: receipt.blockNumber };
}

export function refused(error: unknown): never {
  const name = revertName(error);
  throw name === null ? error : new MoveRefused(name, error);
}

export function createQueues() {
  const queues = new Map<number, Promise<unknown>>();
  return function oneAtATime<T>(index: number, job: () => Promise<T>): Promise<T> {
    const previous = queues.get(index) ?? Promise.resolve();
    const next = previous.then(job, job);
    queues.set(index, next);
    return next;
  };
}

export type OneAtATime = ReturnType<typeof createQueues>;
