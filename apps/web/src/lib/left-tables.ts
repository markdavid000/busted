import { createStore } from "./create-store";

export interface LeftTables {
  left: ReadonlySet<string>;
  gone: ReadonlySet<string>;
}

export const NONE_LEFT: LeftTables = { left: new Set(), gone: new Set() };

export const leftTables = createStore<LeftTables>(NONE_LEFT);

function change(update: (current: LeftTables) => Partial<LeftTables>) {
  const current = leftTables.get();
  leftTables.set({ ...current, ...update(current) });
}

export function markSeatGone(id: bigint) {
  change(({ gone }) => ({ gone: new Set(gone).add(id.toString()) }));
}

export function markLeftTable(id: bigint) {
  change(({ left, gone }) => ({
    left: new Set(left).add(id.toString()),
    gone: new Set(gone).add(id.toString()),
  }));
}

export function forgetLeftTable(id: bigint) {
  change(({ left }) => ({ left: new Set([...left].filter((table) => table !== id.toString())) }));
}

export function forgetGoneSeats(keep: bigint | null = null) {
  const kept = keep?.toString();
  const { gone } = leftTables.get();
  if (![...gone].some((seat) => seat !== kept)) return;
  change(() => ({ gone: new Set([...gone].filter((seat) => seat === kept)) }));
}
