import type { SeatPlacement } from "../../../lib/seat-layout";

const BOARD_SIZE = 7.6;

export function spot(seat: SeatPlacement, pull = 1) {
  const [x, , z] = seat.cup;
  return {
    left: `${50 + ((x * pull) / BOARD_SIZE) * 100}%`,
    top: `${50 + ((z * pull) / BOARD_SIZE) * 100}%`,
  };
}
