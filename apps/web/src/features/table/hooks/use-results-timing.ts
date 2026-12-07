"use client";

import { useState } from "react";

const LAST_REVEAL_WAIT_MS = 3_000;

interface ResultsTimingInput {
  inPlay: boolean;
  finished: boolean;
  endKnown: boolean;
  lastRevealShown: boolean;
  holdReveal: boolean;
  now: number;
}

export function useResultsTiming({
  inPlay,
  finished,
  endKnown,
  lastRevealShown,
  holdReveal,
  now,
}: ResultsTimingInput): boolean {
  const [sawPlay, setSawPlay] = useState(false);
  if (inPlay && !sawPlay) setSawPlay(true);
  const [endSeenAt, setEndSeenAt] = useState<number | null>(null);
  if (finished && endSeenAt === null) setEndSeenAt(now);
  const [lastRevealSeen, setLastRevealSeen] = useState(false);
  if (finished && lastRevealShown && !lastRevealSeen) setLastRevealSeen(true);
  const [resultsOpen, setResultsOpen] = useState(false);

  const waitedForReveal =
    !sawPlay || lastRevealSeen || (endSeenAt !== null && now >= endSeenAt + LAST_REVEAL_WAIT_MS);
  const showResults = finished && endKnown && (resultsOpen || (!holdReveal && waitedForReveal));
  if (showResults && !resultsOpen) setResultsOpen(true);
  return showResults;
}
