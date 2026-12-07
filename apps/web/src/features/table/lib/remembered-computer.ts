import { browserStorage, readJson, writeJson } from "@/lib/browser-storage";

function keyFor(id: bigint): string {
  return `busted:computer-sat:${id.toString()}`;
}

export function computerSatAt(id: bigint): boolean {
  return readJson(browserStorage("session"), keyFor(id), {
    parse: (saved) => saved === true,
    fallback: false,
    problem: "Busted could not check whether the computer sat at this table.",
  });
}

export function rememberComputerAt(id: bigint) {
  writeJson(
    browserStorage("session"),
    keyFor(id),
    true,
    "Busted could not remember that the computer sat at this table."
  );
}
