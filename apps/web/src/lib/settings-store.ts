import { browserStorage, readJson, writeJson } from "./browser-storage";
import { createStore } from "./create-store";
import type { ThemeSetting } from "./theme";

export const MUSIC_TRACKS = ["drum", "bell", "both"] as const;

export type MusicTrack = (typeof MUSIC_TRACKS)[number];

export const BOARD_CHOICES = ["3d", "flat"] as const;

export type BoardSetting = (typeof BOARD_CHOICES)[number];

export interface Settings {
  music: boolean;
  musicTrack: MusicTrack;
  sounds: boolean;
  calmMotion: boolean;
  theme: ThemeSetting;
  seenTips: readonly string[];
  board: BoardSetting;
  boardPicked: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  music: true,
  musicTrack: "both",
  sounds: true,
  calmMotion: false,
  theme: "auto",
  seenTips: [],
  board: "3d",
  boardPicked: false,
};

const STORAGE_KEY = "busted.settings";

const THEMES: readonly ThemeSetting[] = ["auto", "day", "night"];

export function isOneOf<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return allowed.some((choice) => choice === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function fromSaved(saved: Record<string, unknown>): Settings {
  const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
    isOneOf(allowed, value) ? value : fallback;
  const flag = (value: unknown, fallback: boolean) =>
    typeof value === "boolean" ? value : fallback;
  return {
    music: flag(saved.music, DEFAULT_SETTINGS.music),
    musicTrack: pick(saved.musicTrack, MUSIC_TRACKS, DEFAULT_SETTINGS.musicTrack),
    sounds: flag(saved.sounds, DEFAULT_SETTINGS.sounds),
    calmMotion: flag(saved.calmMotion, DEFAULT_SETTINGS.calmMotion),
    theme: pick(saved.theme, THEMES, DEFAULT_SETTINGS.theme),
    seenTips: Array.isArray(saved.seenTips)
      ? saved.seenTips.filter((tip): tip is string => typeof tip === "string")
      : DEFAULT_SETTINGS.seenTips,
    board: pick(saved.board, BOARD_CHOICES, DEFAULT_SETTINGS.board),
    boardPicked: flag(saved.boardPicked, DEFAULT_SETTINGS.boardPicked),
  };
}

export function createSettingsStore(storage: Storage | null) {
  const store = createStore(
    readJson(storage, STORAGE_KEY, {
      parse: (saved) => (isRecord(saved) ? fromSaved(saved) : null),
      fallback: DEFAULT_SETTINGS,
      problem: "Busted could not read saved settings; using the defaults for now.",
    })
  );

  return {
    get: store.get,
    getServer: () => DEFAULT_SETTINGS,
    subscribe: store.subscribe,
    update(change: Partial<Settings>) {
      const next = { ...store.get(), ...change };
      writeJson(
        storage,
        STORAGE_KEY,
        next,
        "Busted could not save settings; they will last until the page closes."
      );
      store.set(next);
    },
  };
}

export type SettingsStore = ReturnType<typeof createSettingsStore>;

let shared: SettingsStore | null = null;

export function settingsStore(): SettingsStore {
  shared ??= createSettingsStore(browserStorage("local"));
  return shared;
}
