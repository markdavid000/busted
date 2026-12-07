import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NONE_LEFT, forgetGoneSeats, leftTables, markSeatGone } from "@/lib/left-tables";
import { useIsSeatGone } from "./use-is-seat-gone";

afterEach(() => {
  leftTables.set(NONE_LEFT);
});

describe("useIsSeatGone", () => {
  it("follows whether the player's seat at this table is gone", () => {
    const { result } = renderHook(() => useIsSeatGone(7n));
    expect(result.current).toBe(false);
    act(() => markSeatGone(7n));
    expect(result.current).toBe(true);
    act(() => forgetGoneSeats());
    expect(result.current).toBe(false);
  });

  it("says no seat is gone when there is no seat", () => {
    markSeatGone(7n);
    expect(renderHook(() => useIsSeatGone(null)).result.current).toBe(false);
  });
});
