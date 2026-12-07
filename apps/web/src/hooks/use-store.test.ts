import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createStore } from "@/lib/create-store";
import { useStore } from "./use-store";

describe("useStore", () => {
  it("shows the store's value and follows its changes", () => {
    const store = createStore("day");
    const { result } = renderHook(() => useStore(store, "server"));
    expect(result.current).toBe("day");
    act(() => store.set("night"));
    expect(result.current).toBe("night");
  });
});
