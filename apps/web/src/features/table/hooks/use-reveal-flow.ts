"use client";

import type { Table } from "@busted/game";
import { useReducer } from "react";
import { revealSnapshot } from "../lib/game-view-model";
import { NO_REVEAL, revealFlow } from "../lib/reveal-flow";
import type { RoundResult } from "../lib/table-events";
import { useRoundResultCatchUp } from "./use-round-result-catch-up";

const RESULT_SHOWN_MS = 6_000;
const RESULT_WAIT_MS = 6_000;

interface RevealFlowInput {
  id: bigint;
  table: Table | null;
  block: bigint;
  now: number;
}

export function useRevealFlow({ id, table, block, now }: RevealFlowInput) {
  const [{ snapshot, shown, closedRound, movedOn }, dispatch] = useReducer(revealFlow, NO_REVEAL);
  if (table?.status === "revealing" && snapshot?.round !== table.round) {
    dispatch({ type: "revealing", snapshot: revealSnapshot(table, block) });
  }
  if (snapshot !== null && snapshot.seenAt === 0n && block > 0n) dispatch({ type: "seen", block });

  const calledRound = snapshot?.round ?? 0;
  const pastCall =
    table !== null &&
    calledRound > 0 &&
    (table.status !== "revealing" || table.round !== calledRound);
  if (pastCall && movedOn?.round !== calledRound) {
    dispatch({ type: "moved-on", round: calledRound, at: now });
  }
  const resultRound = shown?.result.round ?? 0;
  const resultOpen = shown !== null && now < shown.until && closedRound < resultRound;
  const resultMissing = closedRound < calledRound && resultRound !== calledRound;
  const awaitingResult =
    pastCall &&
    resultMissing &&
    movedOn?.round === calledRound &&
    now < movedOn.at + RESULT_WAIT_MS;
  const caughtUp = useRoundResultCatchUp({
    id,
    round: calledRound,
    fromBlock: snapshot?.seenAt ?? 0n,
    wanted: calledRound > 0 && resultMissing && (table?.status === "revealing" || awaitingResult),
  });
  if (caughtUp !== null && resultRound !== caughtUp.round && closedRound < caughtUp.round) {
    dispatch({ type: "caught-up", result: caughtUp, until: now + RESULT_SHOWN_MS });
  }

  return {
    snapshot,
    calledRound,
    resultRound,
    resultOpen,
    awaitingResult,
    holdReveal: resultOpen || awaitingResult,
    openResult: resultOpen && shown !== null ? shown.result : null,
    settle: (result: RoundResult) =>
      dispatch({ type: "settled", result, until: Date.now() + RESULT_SHOWN_MS }),
    dismiss: () => dispatch({ type: "dismissed", round: resultRound }),
  };
}
