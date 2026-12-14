import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sharedCopy } from "./copy";
import { MenuSheet } from "./menu-sheet";

vi.mock("@/hooks/use-prefers-dark", () => ({ usePrefersDark: () => false }));
vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));

describe("MenuSheet", () => {
  it("shows its button only in phone mode", () => {
    render(<MenuSheet />);
    const button = screen.getByRole("button", { name: sharedCopy.menu });
    expect(button.className).toContain("hidden");
    expect(button.className).toContain("phone:inline-flex");
  });

  it("opens a menu holding the screen controls, the tips, the learn links and the disclaimer", () => {
    render(<MenuSheet />);
    fireEvent.click(screen.getByRole("button", { name: sharedCopy.menu }));
    const menu = screen.getByRole("dialog", { name: sharedCopy.menu });
    expect(
      within(menu).getByRole("group", { name: sharedCopy.screenControls })
    ).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: sharedCopy.gameTips })).toBeInTheDocument();
    expect(within(menu).getByRole("link", { name: sharedCopy.howToPlay })).toHaveAttribute(
      "href",
      "/how-to-play"
    );
    expect(within(menu).getByRole("link", { name: sharedCopy.whyFair })).toHaveAttribute(
      "href",
      "/fairness"
    );
    expect(within(menu).getByRole("link", { name: sharedCopy.privacy })).toHaveAttribute(
      "href",
      "/privacy"
    );
    expect(within(menu).getByText(sharedCopy.disclaimer)).toBeInTheDocument();
  });

  it("closes on Escape and hands focus back to its button", async () => {
    render(<MenuSheet />);
    const button = screen.getByRole("button", { name: sharedCopy.menu });
    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole("dialog", { name: sharedCopy.menu }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: sharedCopy.menu })).not.toBeInTheDocument();
    await waitFor(() => expect(button).toHaveFocus());
  });

  it("closes from its own close button", () => {
    render(<MenuSheet />);
    fireEvent.click(screen.getByRole("button", { name: sharedCopy.menu }));
    fireEvent.click(screen.getByRole("button", { name: sharedCopy.closeMenu }));
    expect(screen.queryByRole("dialog", { name: sharedCopy.menu })).not.toBeInTheDocument();
  });
});
