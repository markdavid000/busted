import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sharedCopy } from "@/components/shared/copy";
import { SignInScene } from "./sign-in-scene";

vi.mock("@/hooks/use-prefers-dark", () => ({ usePrefersDark: () => false }));
vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));
vi.mock("../hooks/use-sign-in", () => ({
  useSignIn: () => ({ ready: true, state: { kind: "idle" }, signIn: vi.fn() }),
}));

describe("SignInScene on a phone held sideways", () => {
  it("swaps the screen controls for the menu button", () => {
    render(<SignInScene next={undefined} />);
    expect(screen.getByRole("group", { name: sharedCopy.screenControls }).className).toContain(
      "phone:hidden"
    );
    expect(screen.getByRole("button", { name: sharedCopy.menu }).className).toContain(
      "phone:inline-flex"
    );
  });

  it("keeps the disclaimer on screen beside the sign-in card", () => {
    render(<SignInScene next={undefined} />);
    const copies = screen.getAllByText(sharedCopy.disclaimer);
    expect(copies.filter((copy) => copy.className.includes("phone:block"))).toHaveLength(1);
    expect(copies.filter((copy) => copy.className.includes("phone:hidden"))).toHaveLength(1);
  });
});
