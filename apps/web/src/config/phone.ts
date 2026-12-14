export const PHONE_GAME_QUERY =
  "(pointer: coarse) and (orientation: landscape) and (max-height: 500px)";

export const PHONE_UPRIGHT_QUERY =
  "(pointer: coarse) and (orientation: portrait) and (max-width: 500px)";

export const NARROW_PHONE_QUERY = `${PHONE_GAME_QUERY} and (max-width: 720px)`;
