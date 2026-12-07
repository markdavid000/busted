import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ONE_CHIP } from "@/lib/chips";
import { actionCopy } from "@/lib/copy";
import { NO_DICE, NO_GAME } from "@busted/game/testing";
import { tableCopy } from "../copy";
import { VisitorView } from "./visitor-view";

vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));

type Room = ComponentProps<typeof VisitorView>["room"];

const HOST = "0x0000000000000000000000000000000000001a2b";
const join = vi.fn();

function room(overrides: Partial<Room> = {}, buyIn = 0n): Room {
  return {
    table: {
      id: 12n,
      host: HOST,
      status: "waiting",
      isPrivate: false,
      seatCount: 3,
      buyIn,
      deadline: Date.now() + 600_000,
      ...NO_GAME,
      seats: [],
    },
    role: "visitor",
    line: "",
    seats: [
      {
        player: HOST,
        ready: false,
        isHost: true,
        isActive: true,
        ...NO_DICE,
        isMe: false,
        isComputer: false,
        name: "Dave #1A2B",
        avatarSrc: "/a.svg",
      },
    ],
    freeSeats: 2,
    timeLeft: 500_000,
    timeUp: false,
    myReady: false,
    canStart: false,
    joinProblem: null,
    checkingChips: false,
    busy: false,
    confirm: false,
    toggling: false,
    starting: false,
    leaving: false,
    removing: false,
    canRemove: () => false,
    removePlayer: vi.fn(),
    closing: false,
    joining: false,
    joinStep: "seat",
    invite: "ready",
    unlockingInvite: false,
    computerComing: false,
    computerWait: null,
    computerLeft: false,
    callComputer: vi.fn(),
    toggleReady: vi.fn(),
    start: vi.fn(),
    leave: vi.fn(),
    close: vi.fn(),
    join,
    copyInvite: vi.fn(),
    ...overrides,
  };
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("VisitorView", () => {
  it("shows the table, who is there and a free join button", () => {
    render(<VisitorView room={room()} />);
    expect(screen.getByRole("heading", { name: tableCopy.tableName("12") })).toBeInTheDocument();
    expect(screen.getByText(tableCopy.playersAtTable(1, 3))).toBeInTheDocument();
    expect(screen.getByText(tableCopy.free)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: tableCopy.join }));
    expect(join).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: tableCopy.backToLobby })).toHaveAttribute(
      "href",
      "/play"
    );
  });

  it("names the chips to pay when the table costs something", () => {
    render(<VisitorView room={room({}, 25n * ONE_CHIP)} />);
    expect(screen.getByText(tableCopy.chipsToPlay("25"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tableCopy.payAndJoin("25") })).toBeInTheDocument();
  });

  it("explains why you can't join instead of offering the button", () => {
    render(<VisitorView room={room({ joinProblem: tableCopy.full })} />);
    expect(screen.getByText(tableCopy.full)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: tableCopy.join })).not.toBeInTheDocument();
  });

  it("holds the button while your chips are being checked", () => {
    render(<VisitorView room={room({ checkingChips: true })} />);
    expect(screen.getByRole("button", { name: tableCopy.join })).toBeDisabled();
  });

  it("says it is checking the invite, or asks you to confirm in your wallet", () => {
    const { rerender } = render(<VisitorView room={room({ joining: true, joinStep: "invite" })} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText(tableCopy.checkingInvite)).toBeInTheDocument();
    rerender(<VisitorView room={room({ joining: true, confirm: true })} />);
    expect(screen.getByText(actionCopy.confirmInWallet)).toBeInTheDocument();
  });
});
