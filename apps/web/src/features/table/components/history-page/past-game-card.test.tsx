import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ONE_CHIP } from "@/lib/chips";
import { NO_DICE, NO_GAME } from "@busted/game/testing";
import { tableCopy } from "../../copy";
import type { HistoryGame } from "../../lib/game-log";
import { PastGameCard } from "./past-game-card";

const ME = "0x0000000000000000000000000000000000001a2b";
const ADA = "0x0000000000000000000000000000000000003c4d";
const onOpen = vi.fn();

function game(overrides: Partial<HistoryGame> = {}, buyIn = 10n * ONE_CHIP): HistoryGame {
  return {
    table: {
      id: 7n,
      host: ME,
      status: "finished",
      isPrivate: false,
      seatCount: 2,
      buyIn,
      deadline: 0,
      ...NO_GAME,
      startedAt: Date.UTC(2026, 10, 15, 12),
      round: 4,
      seats: [
        { player: ME, ready: true, isHost: true, isActive: true, ...NO_DICE, dice: 2 },
        { player: ADA, ready: true, isHost: false, isActive: false, ...NO_DICE },
      ],
    },
    outcome: { result: "won", winners: [ME], chips: 10n * ONE_CHIP },
    reason: "last-standing",
    ...overrides,
  };
}

function show(
  played: HistoryGame,
  faceOf: (address: string) => string | undefined = () => undefined
) {
  render(
    <ul>
      <PastGameCard game={played} faceOf={faceOf} onOpen={onOpen} />
    </ul>
  );
  return screen.getByRole("button", { name: tableCopy.pastOpen(tableCopy.tableName("7")) });
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("PastGameCard", () => {
  it("shows the table, the result and the chips won, and opens when pressed", () => {
    const card = show(game());
    expect(card).toHaveTextContent(tableCopy.tableName("7"));
    expect(card).toHaveTextContent(tableCopy.pastResult.won);
    expect(card).toHaveTextContent(tableCopy.pastChipsUp("10"));
    fireEvent.click(card);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("shows the chips lost", () => {
    const card = show(
      game({ outcome: { result: "lost", winners: [ADA], chips: -10n * ONE_CHIP } })
    );
    expect(card).toHaveTextContent(tableCopy.pastResult.lost);
    expect(card).toHaveTextContent(tableCopy.pastChipsDown("10"));
  });

  it("says a free game was free when there is no chip result", () => {
    const card = show(game({ outcome: { result: "won", winners: [ME], chips: null } }, 0n));
    expect(card).toHaveTextContent(tableCopy.free);
  });

  it("names the price when the result is not known", () => {
    const card = show(game({ outcome: { result: "unknown", winners: [], chips: null } }));
    expect(card).toHaveTextContent(tableCopy.pastResult.unknown);
    expect(card).toHaveTextContent(tableCopy.chipsToPlay("10"));
  });

  it("shows each player's face when it is known", () => {
    const card = show(game(), (address) => (address === ME ? "/avatars/1.svg" : undefined));
    expect(card.querySelectorAll("img")).toHaveLength(1);
  });
});
