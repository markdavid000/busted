import { describe, expect, it } from "vitest";
import avatarRules from "../../contracts/contracts/libraries/AvatarRules.sol?raw";
import tableRules from "../../contracts/contracts/libraries/TableRules.sol?raw";
import {
  GAME_CLOCK_MS,
  LOBBY_LIMIT_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PRESET_AVATAR_COUNT,
  STUCK_REVEAL_LIMIT_MS,
  TURN_LIMIT_MS,
  VERIFICATION_LIMIT_MS,
} from "./limits";

const PERIOD_MS: Record<string, number> = { seconds: 1_000, minutes: 60_000 };

function constant(source: string, name: string): { amount: number; period: string } {
  const found = new RegExp(`constant ${name} = (\\d+)(?: (seconds|minutes))?;`).exec(source);
  if (found === null) throw new Error(`The contract has no constant ${name}`);
  return { amount: Number(found[1]), period: found[2] ?? "" };
}

function count(source: string, name: string): number {
  const { amount, period } = constant(source, name);
  if (period !== "") throw new Error(`${name} is a time, not a count`);
  return amount;
}

function milliseconds(source: string, name: string): number {
  const { amount, period } = constant(source, name);
  const scale = PERIOD_MS[period];
  if (scale === undefined) throw new Error(`${name} is a count, not a time`);
  return amount * scale;
}

describe("limits", () => {
  it.each([
    ["MIN_SEATS", MIN_PLAYERS],
    ["MAX_SEATS", MAX_PLAYERS],
  ])("seats as many players as the contract's %s", (name, value) => {
    expect(value).toBe(count(tableRules, name));
  });

  it.each([
    ["LOBBY_LIMIT", LOBBY_LIMIT_MS],
    ["TURN_LIMIT", TURN_LIMIT_MS],
    ["VERIFICATION_LIMIT", VERIFICATION_LIMIT_MS],
    ["STUCK_REVEAL_LIMIT", STUCK_REVEAL_LIMIT_MS],
    ["GAME_CLOCK", GAME_CLOCK_MS],
  ])("lasts as long as the contract's %s", (name, value) => {
    expect(value).toBe(milliseconds(tableRules, name));
  });

  it("offers as many preset faces as the contract accepts", () => {
    expect(PRESET_AVATAR_COUNT).toBe(count(avatarRules, "PRESET_COUNT"));
  });
});
