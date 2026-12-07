"use client";

import { usePrivy } from "@privy-io/react-auth";
import type { Address } from "viem";
import { asAddress } from "@/lib/address";

export function useMyAddress(): Address | undefined {
  const { user } = usePrivy();
  return asAddress(user?.wallet?.address);
}
