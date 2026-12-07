export type Sleep = (ms: number) => Promise<void>;

export interface RetryPolicy {
  sleep: Sleep;
  waitAfter(error: unknown, attempt: number): number | null | Promise<number | null>;
}

export async function retry<T>(
  job: (attempt: number) => Promise<T>,
  { sleep, waitAfter }: RetryPolicy
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await job(attempt);
    } catch (error) {
      const wait = await waitAfter(error, attempt);
      if (wait === null) throw error;
      await sleep(wait);
    }
  }
}
