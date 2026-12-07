export const WINDOW_WIDTH = 30;

export function windowsOf(x: number, width: number) {
  return [x + width * 0.2, x + width * 0.8 - WINDOW_WIDTH];
}

export const HOUSES = [
  { x: 20, width: 210, height: 150, wall: "--seat-yellow", door: "--seat-green" },
  { x: 420, width: 250, height: 175, wall: "--tile", roof: "--seat-red-edge", door: "--seat-blue" },
  { x: 1010, width: 220, height: 155, wall: "--seat-blue", door: "--seat-yellow" },
  {
    x: 1390,
    width: 200,
    height: 140,
    wall: "--seat-green",
    roof: "--seat-blue-edge",
    door: "--seat-red",
  },
];
