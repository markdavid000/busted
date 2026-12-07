"use client";

import { NONE_LEFT, leftTables } from "@/lib/left-tables";
import { useStore } from "./use-store";

export function useHasLeftTable(id: bigint): boolean {
  return useStore(leftTables, NONE_LEFT).left.has(id.toString());
}
