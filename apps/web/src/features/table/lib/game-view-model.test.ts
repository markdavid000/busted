import type { Table } from "@busted/game";
import { NO_GAME } from "@busted/game/testing";
import { describe, expect, it } from "vitest";
import { gameSeats, revealSnapshot, revealView } from "./game-view-model";

const ME = "0x0000000000000000000000000000000000001a2b";
const FOX = "0x0000000000000000000000000000000000003c4d";
const OWL = "0x0000000000000000000000000000000000005e6f";

function table(overrides: Partial<Table> = {}): Table {
  return {
    id: 12n,
    host: ME,
    status: "playing",
    isPrivate: false,
    seatCount: 3,
    buyIn: 0n,
    deadline: 0,
    ...NO_GAME,
    diceInPlay: 7,
    round: 2,
    seats: [
      { player: ME, ready: true, isHost: true, isActive: true, dice: 3, missedTurns: 0 },
      { player: FOX, ready: true, isHost: false, isActive: true, dice: 4, missedTurns: 0 },
      { player: OWL, ready: true, isHost: false, isActive: false, dice: 0, missedTurns: 0 },
    ],
    ...overrides,
  };
}

const names: Record<string, string> = { [ME]: "Me", [FOX]: "Sly Fox", [OWL]: "Wise Owl" };
const nameOf = (address: string) => names[address] ?? "";

describe("revealSnapshot", () => {
  it("keeps each player's dice count and who bid and who called", () => {
    expect(
      revealSnapshot(
        table({ status: "revealing", bid: { quantity: 3, face: 4, bidder: 1 }, caller: 0 }),
        50n
      )
    ).toEqual({
      seenAt: 50n,
      round: 2,
      counts: [3, 4, 0],
      bidder: 1,
      caller: 0,
      bidderPlayer: FOX,
      callerPlayer: ME,
    });
  });

  it("knows nobody when no bid was standing", () => {
    const snapshot = revealSnapshot(table(), 0n);
    expect(snapshot.bidderPlayer).toBeNull();
    expect(snapshot.callerPlayer).toBeNull();
  });
});

describe("revealView", () => {
  const snapshot = revealSnapshot(
    table({ status: "revealing", bid: { quantity: 3, face: 4, bidder: 1 }, caller: 0 }),
    50n
  );
  const shown = {
    round: 2,
    face: 4,
    quantity: 3,
    count: 4,
    loser: ME,
    faces: [4, 1, 2, 4, 4, 6, 3],
  };

  it("shows nothing while no result is open", () => {
    expect(
      revealView({ result: null, snapshot, me: ME, mySeat: 0, nameOf, nameOfSeat: () => "" })
    ).toEqual({ reveal: null, revealedDice: null });
  });

  it("lays out each player's dice, what counted and who bid and called", () => {
    const { reveal, revealedDice } = revealView({
      result: shown,
      snapshot,
      me: ME,
      mySeat: 0,
      nameOf,
      nameOfSeat: (seat) => ["Me", "Sly Fox", "Wise Owl"][seat] ?? "",
    });
    expect(revealedDice).toHaveLength(3);
    expect(reveal).toMatchObject({
      outcome: "holds",
      quantity: 3,
      face: 4,
      count: 4,
      loserName: "Me",
      loserIsMe: true,
    });
    expect(reveal?.rows).toEqual([
      {
        seat: 0,
        name: "Me",
        isMe: true,
        faces: [4, 1, 2],
        counting: [true, true, false],
        matches: 2,
        role: "caller",
      },
      {
        seat: 1,
        name: "Sly Fox",
        isMe: false,
        faces: [4, 4, 6, 3],
        counting: [true, true, false, false],
        matches: 2,
        role: "bidder",
      },
    ]);
  });

  it("still tells the result when the called table was never seen", () => {
    const { reveal, revealedDice } = revealView({
      result: { ...shown, count: 1 },
      snapshot: null,
      me: FOX,
      mySeat: 1,
      nameOf,
      nameOfSeat: () => "",
    });
    expect(revealedDice).toBeNull();
    expect(reveal).toMatchObject({ outcome: "caught", loserIsMe: false, rows: [] });
  });
});

describe("gameSeats", () => {
  const base = {
    mySeat: 0,
    turnPaused: false,
    myTurnHeld: false,
    myPendingBid: null,
    liveBids: {},
    chainBids: [],
    nameOf,
    avatarOf: (address: string) => `/${names[address] ?? "?"}.svg`,
  };

  it("names each seat and marks me and whose turn it is", () => {
    const seats = gameSeats({ ...base, table: table({ turn: 1 }) });
    expect(seats.map((seat) => [seat.name, seat.isMe, seat.isTurn])).toEqual([
      ["Me", true, false],
      ["Sly Fox", false, true],
      ["Wise Owl", false, false],
    ]);
    expect(seats[1]?.avatarSrc).toBe("/Sly Fox.svg");
  });

  it("holds the turn while a result is shown, and holds mine while my move lands", () => {
    expect(gameSeats({ ...base, table: table({ turn: 1 }), turnPaused: true })[1]?.isTurn).toBe(
      false
    );
    expect(gameSeats({ ...base, table: table({ turn: 0 }), myTurnHeld: true })[0]?.isTurn).toBe(
      false
    );
    expect(gameSeats({ ...base, table: table({ turn: 1 }), myTurnHeld: true })[1]?.isTurn).toBe(
      true
    );
  });

  it("shows each player's latest bid from the live feed, then the history, then the standing bid", () => {
    const seats = gameSeats({
      ...base,
      table: table({ bid: { quantity: 4, face: 6, bidder: 2 } }),
      liveBids: { [FOX.toLowerCase()]: { quantity: 3, face: 5 } },
      chainBids: [
        { player: ME, quantity: 2, face: 3 },
        { player: FOX, quantity: 2, face: 4 },
      ],
    });
    expect(seats.map((seat) => seat.lastBid)).toEqual([
      { quantity: 2, face: 3 },
      { quantity: 3, face: 5 },
      { quantity: 4, face: 6, bidder: 2 },
    ]);
  });

  it("shows my bid as soon as I place it", () => {
    const seats = gameSeats({ ...base, table: table(), myPendingBid: { quantity: 5, face: 2 } });
    expect(seats[0]?.lastBid).toEqual({ quantity: 5, face: 2 });
  });
});
