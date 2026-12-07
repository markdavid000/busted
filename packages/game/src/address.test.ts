import { describe, expect, it } from "vitest";
import { sameAddress } from "./address";

const KOLA = "0x00000000000000000000000000000000000c0c0a";
const KOLA_SHOUTING = "0x00000000000000000000000000000000000C0C0A";
const ADA = "0x0000000000000000000000000000000000005e6f";

describe("sameAddress", () => {
  it("matches an address however its letters are cased", () => {
    expect(sameAddress(KOLA, KOLA_SHOUTING)).toBe(true);
  });

  it("tells two different addresses apart", () => {
    expect(sameAddress(KOLA, ADA)).toBe(false);
  });

  it.each([
    [undefined, KOLA],
    [KOLA, null],
    ["", ""],
    ["not an address", "not an address"],
  ])("never matches a missing or malformed address (%s, %s)", (a, b) => {
    expect(sameAddress(a, b)).toBe(false);
  });
});
