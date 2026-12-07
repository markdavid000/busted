import type { Log } from "./log";
import { type Sleep, retry } from "./retry";

export const STARTUP_WAITS_MS = [2_000, 5_000, 10_000, 30_000] as const;

export function untilStarted<T>(
  action: string,
  job: () => Promise<T>,
  { sleep, log }: { sleep: Sleep; log: Log }
): Promise<T> {
  return retry(job, {
    sleep,
    waitAfter: (error, attempt) => {
      const wait = STARTUP_WAITS_MS[Math.min(attempt, STARTUP_WAITS_MS.length) - 1];
      log.warn("start delayed", { action, ms: wait, error });
      return wait;
    },
  });
}
