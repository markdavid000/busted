import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sharedCopy } from "./copy";
import { TurnCard } from "./turn-card";

describe("TurnCard", () => {
  it("asks the player to turn the phone sideways, in the game's own words", () => {
    render(<TurnCard />);
    expect(screen.getByRole("heading", { name: sharedCopy.turnTitle })).toBeInTheDocument();
    expect(screen.getByText(sharedCopy.turnBody)).toBeInTheDocument();
  });

  it("stays hidden unless a phone is held upright", () => {
    render(<TurnCard />);
    const card = screen.getByRole("dialog", { name: sharedCopy.turnTitle });
    expect(card.className).toContain("hidden");
    expect(card.className).toContain("phone-upright:flex");
  });
});
