import { pause } from "./pause";

interface KeepTryingOptions {
  forMs: number;
  everyMs: number;
  onRetry?: (error: unknown) => void;
}

export async function keepTrying<T>(
  attempt: () => Promise<T>,
  { forMs, everyMs, onRetry }: KeepTryingOptions
): Promise<T> {
  const deadline = Date.now() + forMs;
  for (;;) {
    try {
      return await attempt();
    } catch (error) {
      if (Date.now() + everyMs > deadline) throw error;
      onRetry?.(error);
      await pause(everyMs);
    }
  }
}
