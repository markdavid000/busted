import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NONE_LEFT,
  forgetGoneSeats,
  forgetLeftTable,
  leftTables,
  markLeftTable,
  markSeatGone,
} from "./left-tables";

afterEach(() => {
  leftTables.set(NONE_LEFT);
});

describe("left tables", () => {
  it("remembers a table the player left, and that their seat there is gone", () => {
    markLeftTable(7n);
    expect([...leftTables.get().left]).toEqual(["7"]);
    expect([...leftTables.get().gone]).toEqual(["7"]);
  });

  it("can mark a seat gone without saying the player left on purpose", () => {
    markSeatGone(7n);
    expect(leftTables.get().left.size).toBe(0);
    expect([...leftTables.get().gone]).toEqual(["7"]);
  });

  it("forgets leaving a table but keeps its seat gone", () => {
    markLeftTable(7n);
    forgetLeftTable(7n);
    expect(leftTables.get().left.size).toBe(0);
    expect([...leftTables.get().gone]).toEqual(["7"]);
  });

  it("forgets every gone seat except the one to keep", () => {
    markSeatGone(7n);
    markSeatGone(8n);
    forgetGoneSeats(8n);
    expect([...leftTables.get().gone]).toEqual(["8"]);
    forgetGoneSeats();
    expect(leftTables.get().gone.size).toBe(0);
  });

  it("stays quiet when there is no gone seat to forget", () => {
    markSeatGone(8n);
    const listener = vi.fn();
    const stop = leftTables.subscribe(listener);
    forgetGoneSeats(8n);
    expect(listener).not.toHaveBeenCalled();
    stop();
  });

  it("never changes a value it already handed out", () => {
    const before = leftTables.get();
    markLeftTable(3n);
    expect(before.left.size).toBe(0);
    expect(before.gone.size).toBe(0);
  });
});
