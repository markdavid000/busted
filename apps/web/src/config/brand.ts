export const brandColours = {
  die: "#db423c",
  dieLight: "#ec6a5e",
  dieShade: "#b02f2b",
  dieEdge: "#7d1f1c",
  pip: "#f3ead9",
  pipShade: "#d9c9b0",
  night: "#10132c",
  ochre: "#dc932e",
} as const;

export const FIVE_PIPS: readonly (readonly [number, number])[] = [
  [26, 26],
  [74, 26],
  [50, 50],
  [26, 74],
  [74, 74],
];
