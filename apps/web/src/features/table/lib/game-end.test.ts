import { describe, expect, it } from "vitest";
import { toGameEnding } from "./game-end";

const ADA = "0x0000000000000000000000000000000000003c4d";
const KOLA = "0x0000000000000000000000000000000000005e6f";

describe("toGameEnding", () => {
  it("reads each way a game can end", () => {
    expect(toGameEnding({ reason: 0, winners: [ADA] })).toEqual({
      reason: "last-standing",
      winners: [ADA],
    });
    expect(toGameEnding({ reason: 1, winners: [ADA, KOLA] })).toEqual({
      reason: "clock",
      winners: [ADA, KOLA],
    });
    expect(toGameEnding({ reason: 2, winners: [KOLA] })).toEqual({
      reason: "others-left",
      winners: [KOLA],
    });
    expect(toGameEnding({ reason: 3, winners: [] })).toEqual({ reason: "stuck", winners: [] });
  });

  it("refuses a reason it does not know", () => {
    expect(toGameEnding({ reason: 4, winners: [ADA] })).toBeNull();
    expect(toGameEnding({ reason: "clock", winners: [ADA] })).toBeNull();
  });

  it("refuses winners that are not a list of players", () => {
    expect(toGameEnding({ reason: 0, winners: ADA })).toBeNull();
    expect(toGameEnding({ reason: 0, winners: [ADA, 7] })).toBeNull();
    expect(toGameEnding({ reason: 0 })).toBeNull();
  });

  it("refuses anything that is not an event's values", () => {
    expect(toGameEnding(null)).toBeNull();
    expect(toGameEnding(undefined)).toBeNull();
    expect(toGameEnding("ended")).toBeNull();
  });
});
