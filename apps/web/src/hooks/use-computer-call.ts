"use client";

import { publicEnv } from "@/config/env";
import { type ComputerOutcome, requestComputer } from "@/lib/computer-seat";
import { createStore } from "@/lib/create-store";
import { useStore } from "./use-store";

export interface ComputerCall {
  tableId: bigint;
  phase: "asking" | "waking" | "answered";
  outcome: ComputerOutcome | null;
  answeredAt: number | null;
}

const call = createStore<ComputerCall | null>(null);

function update(tableId: bigint, change: Partial<ComputerCall>) {
  const current = call.get();
  if (current?.tableId === tableId) call.set({ ...current, ...change });
}

export function callComputer(tableId: bigint) {
  call.set({ tableId, phase: "asking", outcome: null, answeredAt: null });
  void requestComputer({
    botUrl: publicEnv.botUrl,
    tableId,
    onWaking: () => update(tableId, { phase: "waking" }),
  })
    .catch((error: unknown): ComputerOutcome => {
      console.error("The computer gave an answer we could not read.", error);
      return { kind: "unavailable" };
    })
    .then((outcome) => update(tableId, { phase: "answered", outcome, answeredAt: Date.now() }));
}

export function finishComputerCall(tableId: bigint) {
  if (call.get()?.tableId === tableId) call.set(null);
}

export function useComputerCall(): ComputerCall | null {
  return useStore(call, null);
}
