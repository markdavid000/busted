import type { Table } from "@busted/game";
import { NO_GAME } from "@busted/game/testing";
import { describe, expect, it } from "vitest";
import { ONE_CHIP } from "@/lib/chips";
import { tableCopy } from "../copy";
import { joinProblem } from "./join-problem";

const HOST = "0x0000000000000000000000000000000000001a2b";

function table(overrides: Partial<Table> = {}): Table {
  return {
    id: 12n,
    host: HOST,
    status: "waiting",
    isPrivate: false,
    seatCount: 2,
    buyIn: 5n * ONE_CHIP,
    deadline: 0,
    ...NO_GAME,
    seats: [{ player: HOST, ready: false, isHost: true, isActive: true, dice: 0, missedTurns: 0 }],
    ...overrides,
  };
}

const open = {
  table: table(),
  seatTaken: false,
  seatedAt: null,
  hasInviteCode: false,
  unaffordable: null,
} as const;

const full = table({
  seats: [
    { player: HOST, ready: false, isHost: true, isActive: true, dice: 0, missedTurns: 0 },
    {
      player: "0x0000000000000000000000000000000000003c4d",
      ready: false,
      isHost: false,
      isActive: true,
      dice: 0,
      missedTurns: 0,
    },
  ],
});

describe("joinProblem", () => {
  it.each([
    ["nothing stops a free seat at an open table", open, null],
    ["a seat already taken hides every problem", { ...open, seatTaken: true, table: full }, null],
    ["the game has started", { ...open, table: table({ status: "playing" }) }, tableCopy.started],
    ["every seat is taken", { ...open, table: full }, tableCopy.full],
    ["the player sits at another table", { ...open, seatedAt: 7n }, tableCopy.seatedElsewhere],
    ["the player already sits here", { ...open, seatedAt: 12n }, null],
    [
      "a private table without a code",
      { ...open, table: table({ isPrivate: true }) },
      tableCopy.privateTable,
    ],
    [
      "a private table with a code",
      { ...open, table: table({ isPrivate: true }), hasInviteCode: true },
      null,
    ],
    ["chips not shown yet", { ...open, unaffordable: "show-chips" }, tableCopy.showChipsFirst],
    ["too few chips", { ...open, unaffordable: "too-few" }, tableCopy.notEnough("5")],
    ["chips still being checked", { ...open, unaffordable: "checking" }, null],
  ] as const)("%s", (_, input, problem) => {
    expect(joinProblem(input)).toBe(problem);
  });

  it("names the first problem when there are several", () => {
    expect(
      joinProblem({ ...open, table: table({ status: "playing", isPrivate: true }), seatedAt: 7n })
    ).toBe(tableCopy.started);
  });
});
