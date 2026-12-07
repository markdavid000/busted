import { describe, expect, it, vi } from "vitest";
import { createStore } from "./create-store";

describe("createStore", () => {
  it("starts with the value it was given", () => {
    expect(createStore(3).get()).toBe(3);
  });

  it("tells every listener about a new value", () => {
    const store = createStore("a");
    const first = vi.fn();
    const second = vi.fn();
    store.subscribe(first);
    store.subscribe(second);
    store.set("b");
    expect(store.get()).toBe("b");
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it("stays quiet when the value does not change", () => {
    const store = createStore(1);
    const listener = vi.fn();
    store.subscribe(listener);
    store.set(1);
    expect(listener).not.toHaveBeenCalled();
  });

  it("stops telling a listener once it unsubscribes", () => {
    const store = createStore(0);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.set(1);
    expect(listener).not.toHaveBeenCalled();
  });
});
