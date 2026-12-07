import { describe, expect, it } from "vitest";
import type { RevealSnapshot } from "./game-view-model";
import { NO_REVEAL, revealFlow } from "./reveal-flow";
import type { RoundResult } from "./table-events";

const KOLA = "0x0000000000000000000000000000000000005e6f";

function snapshot(round: number, seenAt: bigint): RevealSnapshot {
  return {
    round,
    seenAt,
    counts: [2, 2],
    bidder: 0,
    caller: 1,
    bidderPlayer: null,
    callerPlayer: null,
  };
}

function result(round: number): RoundResult {
  return { round, face: 4, quantity: 3, count: 1, loser: KOLA, faces: [4, 2, 6, 1] };
}

describe("revealFlow", () => {
  it("keeps the table as it was when the bluff was called", () => {
    const state = revealFlow(NO_REVEAL, { type: "revealing", snapshot: snapshot(2, 0n) });
    expect(state.snapshot).toEqual(snapshot(2, 0n));
    expect(revealFlow(state, { type: "seen", block: 90n }).snapshot?.seenAt).toBe(90n);
  });

  it("has nothing to date before a bluff is called", () => {
    expect(revealFlow(NO_REVEAL, { type: "seen", block: 90n })).toBe(NO_REVEAL);
  });

  it("shows a round's result once, keeping the first time it arrived", () => {
    const first = revealFlow(NO_REVEAL, { type: "settled", result: result(2), until: 1_000 });
    expect(first.shown).toEqual({ result: result(2), until: 1_000 });
    expect(revealFlow(first, { type: "settled", result: result(2), until: 5_000 })).toBe(first);
    expect(
      revealFlow(first, { type: "settled", result: result(3), until: 5_000 }).shown?.until
    ).toBe(5_000);
  });

  it("shows a result found later, when the live one was missed", () => {
    const state = revealFlow(NO_REVEAL, { type: "caught-up", result: result(4), until: 2_000 });
    expect(state.shown).toEqual({ result: result(4), until: 2_000 });
  });

  it("remembers when play moved on, and which result the player closed", () => {
    const moved = revealFlow(NO_REVEAL, { type: "moved-on", round: 2, at: 700 });
    expect(moved.movedOn).toEqual({ round: 2, at: 700 });
    expect(revealFlow(moved, { type: "dismissed", round: 2 }).closedRound).toBe(2);
  });
});
