import { browserStorage, readJson, writeJson } from "@/lib/browser-storage";
import type { FoundGame } from "./game-log";

export interface GameLogMemory {
  searchedTo: bigint;
  joins: FoundGame[];
  lefts: FoundGame[];
}

function keyFor(account: string): string {
  return `busted:games:${account.toLowerCase()}`;
}

function isDigits(value: unknown): value is string {
  return typeof value === "string" && /^\d+$/.test(value);
}

function gamesFrom(value: unknown): FoundGame[] | null {
  if (!Array.isArray(value)) return null;
  const games: FoundGame[] = [];
  for (const item of value) {
    if (!Array.isArray(item) || !isDigits(item[0]) || !isDigits(item[1])) return null;
    games.push({ id: BigInt(item[0]), block: BigInt(item[1]) });
  }
  return games;
}

function memoryFrom(saved: unknown): GameLogMemory | null {
  if (typeof saved !== "object" || saved === null) return null;
  if (!("searchedTo" in saved && "joins" in saved && "lefts" in saved)) return null;
  const joined = gamesFrom(saved.joins);
  const left = gamesFrom(saved.lefts);
  if (!isDigits(saved.searchedTo) || joined === null || left === null) return null;
  return { searchedTo: BigInt(saved.searchedTo), joins: joined, lefts: left };
}

export function rememberedGames(account: string): GameLogMemory | null {
  return readJson(browserStorage("local"), keyFor(account), {
    parse: memoryFrom,
    fallback: null,
    problem: "Saved games could not be read, so they'll be found again.",
  });
}

function plain(games: readonly FoundGame[]): string[][] {
  return games.map((game) => [game.id.toString(), game.block.toString()]);
}

export function rememberGames(account: string, memory: GameLogMemory) {
  writeJson(
    browserStorage("local"),
    keyFor(account),
    {
      searchedTo: memory.searchedTo.toString(),
      joins: plain(memory.joins),
      lefts: plain(memory.lefts),
    },
    "Your games could not be saved for next time."
  );
}
