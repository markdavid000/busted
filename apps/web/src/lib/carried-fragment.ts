import { browserStorage, readJson, removeKey, writeJson } from "./browser-storage";

const KEY = "busted.kept-fragment";

interface Kept {
  path: string;
  fragment: string;
}

function isKept(value: unknown): value is Kept {
  return (
    typeof value === "object" &&
    value !== null &&
    "path" in value &&
    "fragment" in value &&
    typeof value.path === "string" &&
    typeof value.fragment === "string" &&
    value.fragment.startsWith("#")
  );
}

export function keepFragmentFor(path: string, fragment: string) {
  if (fragment.length < 2) return;
  writeJson(
    browserStorage("session"),
    KEY,
    { path, fragment },
    "Busted could not keep the end of the link for after sign in."
  );
}

export function withKeptFragment(path: string): string {
  if (path.includes("#")) return path;
  const storage = browserStorage("session");
  const kept = readJson(storage, KEY, {
    parse: (saved) => (isKept(saved) ? saved : null),
    fallback: null,
    problem: "Busted could not read the end of the link it kept.",
  });
  removeKey(storage, KEY, "Busted could not forget the end of the link it kept.");
  return kept?.path === path ? `${path}${kept.fragment}` : path;
}
