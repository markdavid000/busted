import { renderHook } from "@testing-library/react";
import type { Hex } from "viem";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REVEAL_DEADLINE_MS, REVEAL_RETRY_MS, usePublicReveal } from "./use-public-reveal";

const HANDLE: Hex = `0x${"ab".repeat(32)}`;
const decryptPublic = vi.fn();

vi.mock("@zama-fhe/react-sdk", () => ({
  useDecryptPublicValues: () => ({ mutateAsync: decryptPublic }),
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  decryptPublic.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function reveal(handles: readonly Hex[]) {
  return renderHook(() => usePublicReveal()).result.current(handles);
}

describe("usePublicReveal", () => {
  it("tries every two seconds for up to thirty, as the standards ask", () => {
    expect(REVEAL_RETRY_MS).toBe(2_000);
    expect(REVEAL_DEADLINE_MS).toBe(30_000);
  });

  it("gives back the public values once they can be read", async () => {
    const answer = { clearValues: { [HANDLE]: 5n }, decryptionProof: "0x01" };
    decryptPublic.mockRejectedValueOnce(new Error("not yet")).mockResolvedValue(answer);
    const revealed = reveal([HANDLE]);
    await vi.advanceTimersByTimeAsync(REVEAL_RETRY_MS);
    await expect(revealed).resolves.toBe(answer);
    expect(decryptPublic).toHaveBeenCalledWith([HANDLE]);
    expect(decryptPublic).toHaveBeenCalledTimes(2);
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it("gives up with the last problem once the time is up", async () => {
    decryptPublic.mockRejectedValue(new Error("still hidden"));
    const settled = reveal([HANDLE]).then(
      () => "resolved",
      (error: Error) => error.message
    );
    await vi.advanceTimersByTimeAsync(REVEAL_DEADLINE_MS);
    await expect(settled).resolves.toBe("still hidden");
    expect(decryptPublic).toHaveBeenCalledTimes(REVEAL_DEADLINE_MS / REVEAL_RETRY_MS + 1);
  });
});
