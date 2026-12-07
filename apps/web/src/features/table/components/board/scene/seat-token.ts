import type { ThemeColors } from "@/hooks/use-theme-colors";
import type { SeatColor } from "../../../lib/seat-layout";

export const SEAT_TOKEN: Record<SeatColor, keyof ThemeColors> = {
  red: "--seat-red",
  green: "--seat-green",
  yellow: "--seat-yellow",
  blue: "--seat-blue",
};
