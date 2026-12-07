"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "@/lib/create-store";

export function useStore<T>(store: Store<T>, serverValue: T): T {
  return useSyncExternalStore(store.subscribe, store.get, () => serverValue);
}
