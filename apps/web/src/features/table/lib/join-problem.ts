import { type Table, freeSeats } from "@busted/game";
import type { whyUnaffordable } from "@/lib/chips";
import { formatChips } from "@/lib/chips";
import { tableCopy } from "../copy";

interface JoinProblemInput {
  table: Table;
  seatTaken: boolean;
  seatedAt: bigint | null;
  hasInviteCode: boolean;
  unaffordable: ReturnType<typeof whyUnaffordable>;
}

export function joinProblem({
  table,
  seatTaken,
  seatedAt,
  hasInviteCode,
  unaffordable,
}: JoinProblemInput): string | null {
  if (seatTaken) return null;
  if (table.status !== "waiting") return tableCopy.started;
  if (freeSeats(table) === 0) return tableCopy.full;
  if (seatedAt !== null && seatedAt !== table.id) return tableCopy.seatedElsewhere;
  if (table.isPrivate && !hasInviteCode) return tableCopy.privateTable;
  if (unaffordable === "show-chips") return tableCopy.showChipsFirst;
  if (unaffordable === "too-few") return tableCopy.notEnough(formatChips(table.buyIn));
  return null;
}
