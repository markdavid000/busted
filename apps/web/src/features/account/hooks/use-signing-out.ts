"use client";

import { useStore } from "@/hooks/use-store";
import { createStore } from "@/lib/create-store";

const signingOut = createStore(false);

export function startSigningOut() {
  signingOut.set(true);
}

export function stopSigningOut() {
  signingOut.set(false);
}

export const isSigningOut = signingOut.get;

export function useSigningOut(): boolean {
  return useStore(signingOut, false);
}
