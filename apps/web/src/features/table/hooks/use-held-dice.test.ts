import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { OwnDice } from "./use-own-dice";
import { useHeldDice } from "./use-held-dice";

interface Props {
  dice: number;
  ownDice: OwnDice | null;
  holdDice: boolean;
}

function render(initial: Props) {
  return renderHook(({ dice, ownDice, holdDice }: Props) => useHeldDice(dice, ownDice, holdDice), {
    initialProps: initial,
  });
}

describe("useHeldDice", () => {
  it("follows the dice while nothing is held", () => {
    const { result, rerender } = render({ dice: 4, ownDice: null, holdDice: false });
    rerender({ dice: 3, ownDice: null, holdDice: false });
    expect(result.current.diceShown).toBe(3);
    expect(result.current.lost).toBe(1);
  });

  it("keeps the old count and faces on screen while the reveal is held", () => {
    const ready: OwnDice = { status: "ready", faces: [2, 5] };
    const { result, rerender } = render({ dice: 2, ownDice: ready, holdDice: false });
    rerender({ dice: 1, ownDice: { status: "loading" }, holdDice: true });
    expect(result.current.diceShown).toBe(2);
    expect(result.current.ownShown).toEqual(ready);
    expect(result.current.lost).toBe(0);
    rerender({ dice: 1, ownDice: { status: "loading" }, holdDice: false });
    expect(result.current.diceShown).toBe(1);
    expect(result.current.ownShown).toEqual({ status: "loading" });
    expect(result.current.lost).toBe(1);
  });

  it("forgets a lost die once its fall has been shown", () => {
    const { result, rerender } = render({ dice: 2, ownDice: null, holdDice: false });
    rerender({ dice: 1, ownDice: null, holdDice: false });
    act(() => result.current.lostSeen());
    expect(result.current.lost).toBe(0);
  });
});
