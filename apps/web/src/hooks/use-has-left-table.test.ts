import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NONE_LEFT, forgetLeftTable, leftTables, markLeftTable } from "@/lib/left-tables";
import { useHasLeftTable } from "./use-has-left-table";

afterEach(() => {
  leftTables.set(NONE_LEFT);
});

describe("useHasLeftTable", () => {
  it("follows whether the player left this table", () => {
    const { result } = renderHook(() => useHasLeftTable(7n));
    expect(result.current).toBe(false);
    act(() => markLeftTable(8n));
    expect(result.current).toBe(false);
    act(() => markLeftTable(7n));
    expect(result.current).toBe(true);
    act(() => forgetLeftTable(7n));
    expect(result.current).toBe(false);
  });
});
