import { type Address, type Hex, isHex } from "viem";
import { browserStorage, readJson, removeKey, writeJson } from "@/lib/browser-storage";

const BYTES32_LENGTH = 66;
const NOT_SAVED = "A cash out could not be saved for later.";

function keyFor(account: Address): string {
  return `busted:cash-outs:${account.toLowerCase()}`;
}

function isRequestId(value: unknown): value is Hex {
  return typeof value === "string" && isHex(value) && value.length === BYTES32_LENGTH;
}

export function rememberedCashOuts(account: Address): Hex[] {
  return readJson(browserStorage("local"), keyFor(account), {
    parse: (saved) => (Array.isArray(saved) ? saved.filter(isRequestId) : null),
    fallback: [],
    problem: "Saved cash outs could not be read.",
  });
}

function save(account: Address, ids: Hex[]) {
  const storage = browserStorage("local");
  if (ids.length === 0) removeKey(storage, keyFor(account), NOT_SAVED);
  else writeJson(storage, keyFor(account), ids, NOT_SAVED);
}

export function rememberCashOut(account: Address, id: Hex) {
  const ids = rememberedCashOuts(account);
  if (!ids.includes(id)) save(account, [...ids, id]);
}

export function forgetCashOut(account: Address, id: Hex) {
  save(
    account,
    rememberedCashOuts(account).filter((saved) => saved !== id)
  );
}
