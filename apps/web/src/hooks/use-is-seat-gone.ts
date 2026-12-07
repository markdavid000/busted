"use client";

import { NONE_LEFT, leftTables } from "@/lib/left-tables";
import { useStore } from "./use-store";

export function useIsSeatGone(id: bigint | null): boolean {
  const { gone } = useStore(leftTables, NONE_LEFT);
  return id !== null && gone.has(id.toString());
}
