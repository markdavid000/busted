import { BaseError, ResourceNotFoundRpcError } from "viem";
import { type Sleep, retry } from "./retry";

const CATCH_UP_TRIES = 3;
const CATCH_UP_WAIT_MS = 1_000;

export function checkBlock(atBlock: bigint | undefined, latest: bigint): bigint {
  return atBlock !== undefined && atBlock > latest ? atBlock : latest;
}

function isBehind(error: unknown): boolean {
  return (
    error instanceof BaseError &&
    error.walk((cause) => cause instanceof ResourceNotFoundRpcError) !== null
  );
}

export function untilCaughtUp<T>(job: () => Promise<T>, sleep: Sleep): Promise<T> {
  return retry(job, {
    sleep,
    waitAfter: (error, attempt) =>
      isBehind(error) && attempt < CATCH_UP_TRIES ? CATCH_UP_WAIT_MS : null,
  });
}
