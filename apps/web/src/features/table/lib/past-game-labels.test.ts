import { describe, expect, it } from "vitest";
import { ONE_CHIP } from "@/lib/chips";
import { tableCopy } from "../copy";
import { chipsLabel, startedLabel } from "./past-game-labels";

describe("chipsLabel", () => {
  it("says how many chips the player won or lost", () => {
    expect(chipsLabel(5n * ONE_CHIP)).toBe(tableCopy.pastChipsUp("5"));
    expect(chipsLabel(-3n * ONE_CHIP)).toBe(tableCopy.pastChipsDown("3"));
    expect(chipsLabel(0n)).toBe(tableCopy.pastChipsEven);
  });

  it("says nothing when the chips are not known", () => {
    expect(chipsLabel(null)).toBeNull();
  });
});

describe("startedLabel", () => {
  it("says when the game started", () => {
    expect(startedLabel(Date.UTC(2026, 11, 7, 12))).toMatch(/^Started .*2026/);
  });
});
