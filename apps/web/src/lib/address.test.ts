import { describe, expect, it } from "vitest";
import { asAddress, sameAddress } from "./address";

const ADA = "0x00000000000000000000000000000000000000Ad";

describe("asAddress", () => {
  it("keeps a real address", () => {
    expect(asAddress(ADA)).toBe(ADA);
    expect(asAddress(ADA.toLowerCase())).toBe(ADA.toLowerCase());
  });

  it("refuses anything that is not an address", () => {
    expect(asAddress(undefined)).toBeUndefined();
    expect(asAddress(null)).toBeUndefined();
    expect(asAddress("")).toBeUndefined();
    expect(asAddress("0x1")).toBeUndefined();
  });
});

describe("sameAddress", () => {
  it("matches the same address whatever the letter case", () => {
    expect(sameAddress(ADA, ADA.toLowerCase())).toBe(true);
    expect(sameAddress(ADA.toLowerCase(), ADA)).toBe(true);
  });

  it("tells different addresses apart", () => {
    expect(sameAddress(ADA, "0x0000000000000000000000000000000000000b0b")).toBe(false);
  });

  it("never matches a missing or broken address", () => {
    expect(sameAddress(undefined, undefined)).toBe(false);
    expect(sameAddress(ADA, undefined)).toBe(false);
    expect(sameAddress(null, ADA)).toBe(false);
    expect(sameAddress("0x1", "0x1")).toBe(false);
  });
});
