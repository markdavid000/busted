import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMPUTER_PLAYERS } from "@/config/computer-players";
import { MoveNotReadyError } from "@/lib/errors";
import { useLatestOpenTables, useOpenTables } from "./use-open-tables";

vi.mock("@/config/env", () => ({
  publicEnv: { privyAppId: "test-app", sepoliaRpcUrl: "http://127.0.0.1:8545" },
}));

const ME = "0x0000000000000000000000000000000000001a2b";
const ADA = "0x0000000000000000000000000000000000003c4d";
const NOW = 1_700_000_000_000;
const WAITING = 1;
const PLAYING = 3;

let listed: { data?: unknown[]; isError: boolean } = { isError: false };
const refetch = vi.fn();
const readContract = vi.fn();
let client: { readContract: typeof readContract } | undefined = { readContract };

vi.mock("@privy-io/react-auth", () => ({
  usePrivy: () => ({ user: { wallet: { address: ME } } }),
}));
vi.mock("@/hooks/use-now", () => ({ useNow: () => NOW }));
vi.mock("wagmi", () => ({
  useReadContract: () => ({ ...listed, refetch }),
  usePublicClient: () => client,
}));

function view(id: bigint, change: Record<string, unknown> = {}) {
  return {
    id,
    host: ADA,
    status: WAITING,
    isPrivate: false,
    seatCount: 2,
    playerCount: 1,
    buyIn: 0n,
    createdAt: 0n,
    deadline: BigInt((NOW + 10 * 60_000) / 1000),
    ...change,
  };
}

afterEach(() => {
  listed = { isError: false };
  client = { readContract };
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("useOpenTables", () => {
  it("is loading until the open tables are read", () => {
    expect(renderHook(() => useOpenTables()).result.current).toEqual({ status: "loading" });
  });

  it("offers to try again when the tables can't be read", () => {
    listed = { isError: true };
    const { result } = renderHook(() => useOpenTables());
    expect(result.current.status).toBe("failed");
    if (result.current.status === "failed") result.current.retry();
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("lists only tables other people opened that still have a seat and time left", () => {
    listed = {
      isError: false,
      data: [
        view(1n),
        view(2n, { host: ME }),
        view(3n, { host: COMPUTER_PLAYERS[0] }),
        view(4n, { playerCount: 2 }),
        view(5n, { status: PLAYING }),
        view(6n, { deadline: BigInt((NOW + 30_000) / 1000) }),
      ],
    };
    const { result } = renderHook(() => useOpenTables());
    expect(result.current.status).toBe("ready");
    if (result.current.status === "ready") {
      expect(result.current.tables.map((table) => table.id)).toEqual([1n]);
    }
  });

  it("shows an empty list when nobody has a table open", () => {
    listed = { isError: false, data: [] };
    expect(renderHook(() => useOpenTables()).result.current).toEqual({
      status: "ready",
      tables: [],
    });
  });
});

describe("useLatestOpenTables", () => {
  it("reads the open tables again at the moment it is asked", async () => {
    vi.spyOn(Date, "now").mockReturnValue(NOW);
    readContract.mockResolvedValue([view(1n), view(4n, { playerCount: 2 })]);
    const latest = renderHook(() => useLatestOpenTables()).result.current;
    const tables = await latest();
    expect(readContract).toHaveBeenCalledWith(
      expect.objectContaining({ functionName: "openTables" })
    );
    expect(tables.map((table) => table.id)).toEqual([1n]);
  });

  it("asks the player to wait while the network is not ready", async () => {
    client = undefined;
    const latest = renderHook(() => useLatestOpenTables()).result.current;
    await expect(latest()).rejects.toBeInstanceOf(MoveNotReadyError);
  });
});
