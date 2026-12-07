import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMyAddress } from "./use-my-address";

const ALICE = "0x00000000000000000000000000000000000a11ce";

let user: { wallet?: { address: string } } | null = null;

vi.mock("@privy-io/react-auth", () => ({ usePrivy: () => ({ user }) }));

beforeEach(() => {
  user = null;
});

describe("useMyAddress", () => {
  it("gives the signed-in player's address", () => {
    user = { wallet: { address: ALICE } };
    expect(renderHook(() => useMyAddress()).result.current).toBe(ALICE);
  });

  it("gives nothing before sign in or before the wallet exists", () => {
    expect(renderHook(() => useMyAddress()).result.current).toBeUndefined();
    user = {};
    expect(renderHook(() => useMyAddress()).result.current).toBeUndefined();
  });

  it("gives nothing for a value that is not an address", () => {
    user = { wallet: { address: "not an address" } };
    expect(renderHook(() => useMyAddress()).result.current).toBeUndefined();
  });
});
