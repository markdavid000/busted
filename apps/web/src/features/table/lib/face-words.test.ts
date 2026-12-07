import { describe, expect, it } from "vitest";
import { tableCopy } from "../copy";
import { bidWords, faceWord } from "./face-words";

describe("faceWord", () => {
  it("names each face of a die", () => {
    expect([1, 2, 3, 4, 5, 6].map(faceWord)).toEqual(tableCopy.faceWords);
  });

  it("falls back to the number for a face it has no word for", () => {
    expect(faceWord(7)).toBe("7");
  });
});

describe("bidWords", () => {
  it("says a bid as a count of a face", () => {
    expect(bidWords({ quantity: 4, face: 5 })).toBe(tableCopy.bid(4, "five"));
  });
});
