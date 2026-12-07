import { describe, expect, it } from "vitest";
import { isForTable, toPlacedBid, toRoundResult, toTableEvent } from "./table-events";

const ADA = "0x0000000000000000000000000000000000003c4d";
const KOLA = "0x0000000000000000000000000000000000005e6f";

describe("isForTable", () => {
  it("keeps the events of this table only", () => {
    expect(isForTable({ eventName: "TableCancelled", args: { id: 12n } }, 12n)).toBe(true);
    expect(isForTable({ eventName: "TableCancelled", args: { id: 13n } }, 12n)).toBe(false);
  });

  it("skips events that belong to no table", () => {
    expect(isForTable({ eventName: "Paused", args: { account: ADA } }, 12n)).toBe(false);
  });
});

describe("toPlacedBid", () => {
  it("reads who bid what in which round", () => {
    expect(toPlacedBid({ id: 12n, round: 2, player: ADA, quantity: 3, face: 5 })).toEqual({
      round: 2,
      player: ADA,
      quantity: 3,
      face: 5,
    });
  });

  it("refuses a bid missing any of its parts", () => {
    expect(toPlacedBid({ round: 2, player: ADA, quantity: 3 })).toBeNull();
    expect(toPlacedBid({ player: ADA, quantity: 3, face: 5 })).toBeNull();
  });
});

describe("toRoundResult", () => {
  it("reads how a called bluff came out, with every die shown", () => {
    expect(
      toRoundResult({
        id: 12n,
        round: 3,
        face: 4,
        quantity: 5,
        count: 2,
        loser: KOLA,
        revealedFaces: [4, 1, 6],
      })
    ).toEqual({ round: 3, face: 4, quantity: 5, count: 2, loser: KOLA, faces: [4, 1, 6] });
  });

  it("refuses a result missing any of its parts", () => {
    expect(toRoundResult({ round: 3, face: 4, quantity: 5, count: 2, loser: KOLA })).toBeNull();
    expect(
      toRoundResult({ round: 3, face: 4, quantity: 5, loser: KOLA, revealedFaces: [] })
    ).toBeNull();
  });
});

describe("toTableEvent", () => {
  it("keeps the player, host and ready mark a notice needs", () => {
    expect(
      toTableEvent({ eventName: "PlayerReady", args: { id: 12n, player: ADA, ready: true } })
    ).toEqual({ eventName: "PlayerReady", args: { player: ADA, host: undefined, ready: true } });
    expect(toTableEvent({ eventName: "HostChanged", args: { id: 12n, host: KOLA } })).toEqual({
      eventName: "HostChanged",
      args: { player: undefined, host: KOLA, ready: undefined },
    });
  });
});
