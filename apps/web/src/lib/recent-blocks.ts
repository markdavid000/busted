export const RECENT_BLOCKS = 9_000n;

export function recentFromBlock(head: bigint): bigint {
  return head > RECENT_BLOCKS ? head - RECENT_BLOCKS : 0n;
}
