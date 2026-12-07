import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pause } from "./pause";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("pause", () => {
  it("settles only once the time has passed", async () => {
    let settled = false;
    void pause(1_000).then(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(true);
  });
});
