import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { OwnDice } from "../hooks/use-own-dice";
import { faceWord } from "../lib/face-words";
import { SeatDice } from "./seat-dice";

const ownDice: OwnDice = { status: "ready", faces: [5, 2] };

describe("SeatDice", () => {
  it("keeps a compact seat's own dice at their desktop size, shrinking them only on phones", () => {
    render(<SeatDice dice={2} ownDice={ownDice} matching={null} size="compact" />);
    const die = screen.getByRole("img", { name: faceWord(5) }).firstElementChild;
    expect(die?.className).toContain("size-9");
    expect(die?.className).toContain("phone:size-5");
    expect(die?.className).toContain("phone-upright:size-5");
  });
});
