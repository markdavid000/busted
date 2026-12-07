import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./brand-logo";

describe("BrandLogo", () => {
  it("links home under the game's name, with the die left out of what is read aloud", () => {
    render(<BrandLogo href="/play" />);
    const link = screen.getByRole("link", { name: siteConfig.name });
    expect(link).toHaveAttribute("href", "/play");
    expect(link).toHaveClass("font-heading");
    const die = link.querySelector("[aria-hidden]");
    expect(die).toHaveClass("bg-brand-die");
    expect(die?.querySelectorAll(".bg-brand-pip")).toHaveLength(5);
  });
});
