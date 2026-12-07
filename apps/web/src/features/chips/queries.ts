import type { Address } from "viem";

export const chipsKeys = {
  pendingCashOut: (account: Address | undefined) => ["chips", "pending-cash-out", account] as const,
};
