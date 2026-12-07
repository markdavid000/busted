import { createStore } from "./create-store";

const blocks = createStore(0n);

export const newestBlock = blocks.get;

export const onBlock = blocks.subscribe;

export function seeBlock(block: bigint) {
  if (block > blocks.get()) blocks.set(block);
}

export function forgetBlocks() {
  blocks.set(0n);
}
