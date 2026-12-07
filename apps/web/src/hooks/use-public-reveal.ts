"use client";

import { useDecryptPublicValues } from "@zama-fhe/react-sdk";
import type { Hex } from "viem";
import { keepTrying } from "@/lib/keep-trying";

export const REVEAL_DEADLINE_MS = 30_000;
export const REVEAL_RETRY_MS = 2_000;

export function usePublicReveal() {
  const { mutateAsync: decryptPublic } = useDecryptPublicValues();

  return function reveal(handles: readonly Hex[]) {
    return keepTrying(() => decryptPublic([...handles]), {
      forMs: REVEAL_DEADLINE_MS,
      everyMs: REVEAL_RETRY_MS,
      onRetry: (error) => console.warn("A revealed value is not public yet. Trying again.", error),
    });
  };
}
