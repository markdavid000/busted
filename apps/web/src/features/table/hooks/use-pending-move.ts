"use client";

import { useState } from "react";

interface Pending<Value> {
  value: Value;
  block: bigint | null;
}

export interface PendingMove<Value> {
  shown: Value | null;
  track: <Receipt extends { blockNumber: bigint }>(
    value: Value,
    send: () => Promise<Receipt>
  ) => Promise<Receipt>;
}

export function usePendingMove<Value>(readAt: bigint | null): PendingMove<Value> {
  const [pending, setPending] = useState<Pending<Value> | null>(null);
  const confirmed =
    pending !== null && pending.block !== null && readAt !== null && readAt >= pending.block;
  if (confirmed) setPending(null);

  async function track<Receipt extends { blockNumber: bigint }>(
    value: Value,
    send: () => Promise<Receipt>
  ): Promise<Receipt> {
    setPending({ value, block: null });
    try {
      const receipt = await send();
      setPending({ value, block: receipt.blockNumber });
      return receipt;
    } catch (error) {
      setPending(null);
      throw error;
    }
  }

  return { shown: pending !== null && !confirmed ? pending.value : null, track };
}
