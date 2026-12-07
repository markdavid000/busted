import { describe, expect, it } from "vitest";
import { RECENT_BLOCKS, recentFromBlock } from "./recent-blocks";

describe("recentFromBlock", () => {
  it("looks back a fixed number of blocks from the head", () => {
    expect(recentFromBlock(RECENT_BLOCKS + 500n)).toBe(500n);
  });

  it("starts from the first block when the chain is younger than that", () => {
    expect(recentFromBlock(RECENT_BLOCKS)).toBe(0n);
    expect(recentFromBlock(12n)).toBe(0n);
  });
});
