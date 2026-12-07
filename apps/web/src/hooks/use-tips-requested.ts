"use client";

import { tipsRequest } from "@/lib/tips-request";
import { useStore } from "./use-store";

export function useTipsRequested(): boolean {
  return useStore(tipsRequest, false);
}
