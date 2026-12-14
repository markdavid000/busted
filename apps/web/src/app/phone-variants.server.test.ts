import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PHONE_GAME_QUERY, PHONE_UPRIGHT_QUERY } from "@/config/phone";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");

function variantQuery(name: string): string | undefined {
  const pattern = new RegExp(`@custom-variant ${name} \\{\\s*@media ([^{]+?)\\s*\\{`);
  return pattern.exec(css)?.[1];
}

describe("phone variants", () => {
  it("switches on phone mode with the same query the app's hooks use", () => {
    expect(variantQuery("phone")).toBe(PHONE_GAME_QUERY);
  });

  it("shows the turn card with the same query the app's hooks use", () => {
    expect(variantQuery("phone-upright")).toBe(PHONE_UPRIGHT_QUERY);
  });

  it("never matches a mouse or a trackpad", () => {
    expect(PHONE_GAME_QUERY).toContain("(pointer: coarse)");
    expect(PHONE_UPRIGHT_QUERY).toContain("(pointer: coarse)");
  });
});
