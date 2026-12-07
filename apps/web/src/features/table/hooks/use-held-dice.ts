"use client";

import { useState } from "react";
import type { OwnDice } from "./use-own-dice";

export function useHeldDice(dice: number, ownDice: OwnDice | null, holdDice: boolean) {
  const [diceShown, setDiceShown] = useState(dice);
  const [lost, setLost] = useState(0);
  if (!holdDice && diceShown !== dice) {
    if (dice < diceShown) setLost((count) => count + 1);
    setDiceShown(dice);
  }
  const liveFaces = ownDice?.status === "ready" ? ownDice.faces : null;
  const [heldFaces, setHeldFaces] = useState(liveFaces);
  if (!holdDice && heldFaces?.join() !== liveFaces?.join()) setHeldFaces(liveFaces);
  const ownShown: OwnDice | null =
    holdDice && heldFaces !== null ? { status: "ready", faces: heldFaces } : ownDice;

  return { diceShown, ownShown, lost, lostSeen: () => setLost(0) };
}
