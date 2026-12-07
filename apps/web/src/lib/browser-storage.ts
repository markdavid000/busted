export type StorageArea = "local" | "session";

interface JsonRead<T> {
  parse: (saved: unknown) => T | null;
  fallback: T;
  problem: string;
}

export function browserStorage(area: StorageArea): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return area === "local" ? window.localStorage : window.sessionStorage;
  } catch (error) {
    console.warn(`Busted cannot use the browser's ${area} storage.`, error);
    return null;
  }
}

export function readJson<T>(
  storage: Storage | null,
  key: string,
  { parse, fallback, problem }: JsonRead<T>
): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    return parse(JSON.parse(raw)) ?? fallback;
  } catch (error) {
    console.warn(problem, error);
    return fallback;
  }
}

export function writeJson(storage: Storage | null, key: string, value: unknown, problem: string) {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(problem, error);
  }
}

export function removeKey(storage: Storage | null, key: string, problem: string) {
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch (error) {
    console.warn(problem, error);
  }
}
