import type { RevealSnapshot } from "./game-view-model";
import type { RoundResult } from "./table-events";

export interface RevealFlowState {
  snapshot: RevealSnapshot | null;
  shown: { result: RoundResult; until: number } | null;
  closedRound: number;
  movedOn: { round: number; at: number } | null;
}

export type RevealFlowAction =
  | { type: "revealing"; snapshot: RevealSnapshot }
  | { type: "seen"; block: bigint }
  | { type: "moved-on"; round: number; at: number }
  | { type: "settled"; result: RoundResult; until: number }
  | { type: "caught-up"; result: RoundResult; until: number }
  | { type: "dismissed"; round: number };

export const NO_REVEAL: RevealFlowState = {
  snapshot: null,
  shown: null,
  closedRound: 0,
  movedOn: null,
};

export function revealFlow(state: RevealFlowState, action: RevealFlowAction): RevealFlowState {
  switch (action.type) {
    case "revealing":
      return { ...state, snapshot: action.snapshot };
    case "seen":
      return state.snapshot
        ? { ...state, snapshot: { ...state.snapshot, seenAt: action.block } }
        : state;
    case "moved-on":
      return { ...state, movedOn: { round: action.round, at: action.at } };
    case "settled":
      return state.shown?.result.round === action.result.round
        ? state
        : { ...state, shown: { result: action.result, until: action.until } };
    case "caught-up":
      return { ...state, shown: { result: action.result, until: action.until } };
    case "dismissed":
      return { ...state, closedRound: action.round };
  }
}
