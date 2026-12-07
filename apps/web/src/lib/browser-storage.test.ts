import { afterEach, describe, expect, it, vi } from "vitest";
import { browserStorage, readJson, removeKey, writeJson } from "./browser-storage";

const KEY = "busted:test";
const asNumber = (saved: unknown) => (typeof saved === "number" ? saved : null);

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("browserStorage", () => {
  it("hands out the browser's local and session storage", () => {
    expect(browserStorage("local")).toBe(window.localStorage);
    expect(browserStorage("session")).toBe(window.sessionStorage);
  });
});

describe("readJson and writeJson", () => {
  it("gives back what was written", () => {
    const storage = browserStorage("local");
    writeJson(storage, KEY, 7, "could not save");
    expect(readJson(storage, KEY, { parse: asNumber, fallback: 0, problem: "unread" })).toBe(7);
  });

  it("uses the fallback for nothing saved or a value it does not accept", () => {
    const storage = browserStorage("local");
    expect(readJson(storage, KEY, { parse: asNumber, fallback: 0, problem: "unread" })).toBe(0);
    window.localStorage.setItem(KEY, JSON.stringify("seven"));
    expect(readJson(storage, KEY, { parse: asNumber, fallback: 0, problem: "unread" })).toBe(0);
  });

  it("uses the fallback and warns when what was saved is not readable", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    window.localStorage.setItem(KEY, "{not json");
    const read = readJson(browserStorage("local"), KEY, {
      parse: asNumber,
      fallback: 0,
      problem: "unread",
    });
    expect(read).toBe(0);
    expect(warn).toHaveBeenCalledExactlyOnceWith("unread", expect.any(SyntaxError));
  });

  it("warns and carries on when the browser refuses to save", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    writeJson(browserStorage("local"), KEY, 7, "could not save");
    expect(warn).toHaveBeenCalledExactlyOnceWith("could not save", expect.any(Error));
  });

  it("does nothing without storage", () => {
    writeJson(null, KEY, 7, "could not save");
    removeKey(null, KEY, "could not forget");
    expect(readJson(null, KEY, { parse: asNumber, fallback: 3, problem: "unread" })).toBe(3);
  });
});

describe("removeKey", () => {
  it("forgets what was saved", () => {
    const storage = browserStorage("session");
    writeJson(storage, KEY, 7, "could not save");
    removeKey(storage, KEY, "could not forget");
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
  });

  it("warns and carries on when the browser refuses to forget", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    removeKey(browserStorage("local"), KEY, "could not forget");
    expect(warn).toHaveBeenCalledExactlyOnceWith("could not forget", expect.any(Error));
  });
});
