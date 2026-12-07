import { describe, expect, it } from "vitest";
import { asAddress } from "./address";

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
