import { describe, expect, it } from "vitest";
import { retry } from "./retry";

function flaky<T>(failures: number, result: T) {
  let calls = 0;
  const attempts: number[] = [];
  return {
    attempts,
    job: async (attempt: number) => {
      attempts.push(attempt);
      calls += 1;
      if (calls <= failures) throw new Error(`failure ${calls}`);
      return result;
    },
  };
}

describe("retry", () => {
  it("returns the first success without waiting", async () => {
    const waits: number[] = [];
    const { job } = flaky(0, "table");
    const result = await retry(job, {
      sleep: async (ms) => void waits.push(ms),
      waitAfter: () => 1_000,
    });
    expect(result).toBe("table");
    expect(waits).toEqual([]);
  });

  it("waits as long as the policy says between attempts, numbering each attempt", async () => {
    const waits: number[] = [];
    const seen: { message: string; attempt: number }[] = [];
    const { job, attempts } = flaky(2, "table");
    const result = await retry(job, {
      sleep: async (ms) => void waits.push(ms),
      waitAfter: (error, attempt) => {
        seen.push({ message: error instanceof Error ? error.message : "", attempt });
        return attempt * 100;
      },
    });
    expect(result).toBe("table");
    expect(attempts).toEqual([1, 2, 3]);
    expect(waits).toEqual([100, 200]);
    expect(seen).toEqual([
      { message: "failure 1", attempt: 1 },
      { message: "failure 2", attempt: 2 },
    ]);
  });

  it("passes the last error on, unchanged, once the policy gives up", async () => {
    const waits: number[] = [];
    const { job, attempts } = flaky(5, "table");
    const failing = retry(job, {
      sleep: async (ms) => void waits.push(ms),
      waitAfter: (_error, attempt) => (attempt >= 3 ? null : 50),
    });
    await expect(failing).rejects.toThrow("failure 3");
    expect(attempts).toEqual([1, 2, 3]);
    expect(waits).toEqual([50, 50]);
  });

  it("lets the policy look something up before deciding", async () => {
    const { job, attempts } = flaky(1, "table");
    const result = await retry(job, {
      sleep: async () => undefined,
      waitAfter: async () => 0,
    });
    expect(result).toBe("table");
    expect(attempts).toEqual([1, 2]);
  });
});
