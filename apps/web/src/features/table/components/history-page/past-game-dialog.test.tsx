import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMPUTER_PLAYERS } from "@/config/computer-players";
import { ONE_CHIP } from "@/lib/chips";
import { NO_DICE, NO_GAME } from "@busted/game/testing";
import { tableCopy } from "../../copy";
import type { HistoryGame } from "../../lib/game-log";
import { PastGameDialog } from "./past-game-dialog";

vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));

const ME = "0x0000000000000000000000000000000000001a2b";
const ADA = "0x0000000000000000000000000000000000003c4d";
const onClose = vi.fn();

function nameOf(address: string) {
  return address === ME ? "Favour" : "Ada";
}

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

function show(played: HistoryGame | null) {
  render(
    <PastGameDialog game={played} nameOf={nameOf} faceOf={() => undefined} onClose={onClose} />
  );
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("PastGameDialog", () => {
  it("stays closed with no game chosen", () => {
    show(null);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("tells the story of a won game: players, ending, rounds, pot and shares", () => {
    show(game());
    const dialog = screen.getByRole("dialog", { name: tableCopy.tableName("7") });
    expect(dialog).toHaveTextContent(
      tableCopy.pastSummary(tableCopy.pastResult.won, tableCopy.pastChipsUp("10"))
    );
    expect(dialog).toHaveTextContent("Favour");
    expect(dialog).toHaveTextContent("Ada");
    expect(dialog).toHaveTextContent(tableCopy.pastDiceLeft(2));
    expect(dialog).toHaveTextContent(
      tableCopy.pastHowItEnded(tableCopy.pastEndedBy["last-standing"])
    );
    expect(dialog).toHaveTextContent(tableCopy.pastWonBy("Favour"));
    expect(dialog).toHaveTextContent(tableCopy.pastRounds(4));
    expect(dialog).toHaveTextContent(tableCopy.pastPot("20"));
    expect(dialog).toHaveTextContent(tableCopy.pastShare("Favour", "20"));
  });

  it("leaves out the pot for a free game and the winners when nobody won", () => {
    show(game({ outcome: { result: "stopped", winners: [], chips: null }, reason: "stuck" }, 0n));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent(tableCopy.pastResult.stopped);
    expect(dialog).not.toHaveTextContent(tableCopy.pastWonBy(""));
    expect(dialog).not.toHaveTextContent(tableCopy.pastPot("0"));
  });

  it("marks a computer player", () => {
    const computer = COMPUTER_PLAYERS[0] ?? ADA;
    const played = game();
    show({
      ...played,
      table: {
        ...played.table,
        seats: [
          { player: ME, ready: true, isHost: true, isActive: true, ...NO_DICE, dice: 2 },
          { player: computer, ready: true, isHost: false, isActive: false, ...NO_DICE },
        ],
      },
    });
    expect(within(screen.getByRole("dialog")).getAllByText(tableCopy.computer)).toHaveLength(1);
  });

  it("closes from its close button", () => {
    show(game());
    fireEvent.click(screen.getByRole("button", { name: tableCopy.pastClose }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
