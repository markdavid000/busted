import type { QueryClient, QueryKey } from "@tanstack/react-query";

export const CONTRACT_READS = ["readContract"] as const;

interface ContractRead {
  functionName: string;
  args: readonly unknown[];
}

export function contractReadOf(queryKey: QueryKey): ContractRead | null {
  const [kind, request] = queryKey;
  if (kind !== CONTRACT_READS[0] || typeof request !== "object" || request === null) return null;
  if (!("functionName" in request) || typeof request.functionName !== "string") return null;
  const args: readonly unknown[] =
    "args" in request && Array.isArray(request.args) ? request.args : [];
  return { functionName: request.functionName, args };
}

export function isNotTableRead(query: { queryKey: QueryKey }): boolean {
  return contractReadOf(query.queryKey)?.functionName !== "getTable";
}

export function invalidateSeatReads(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: CONTRACT_READS });
}

export function invalidateSeatReadsBesideTable(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: CONTRACT_READS, predicate: isNotTableRead });
}
