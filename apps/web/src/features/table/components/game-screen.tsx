"use client";

import { Appear } from "@/components/shared/appear";
import { useGame } from "../hooks/use-game";
import { GameView } from "./game-view";
import { ResultsCard } from "./results-card";
import { screenFrameVariants } from "./table-variants";
import { TableLoading } from "./table-loading";

interface GameScreenProps {
  id: bigint;
}

export function GameScreen({ id }: GameScreenProps) {
  const { view } = useGame(id);
  const screen = !view ? "loading" : view.showResults ? "results" : "game";
  return (
    <Appear show swapKey={screen} className={screenFrameVariants()}>
      {!view ? (
        <TableLoading />
      ) : view.showResults ? (
        <ResultsCard game={view} />
      ) : (
        <GameView game={view} />
      )}
    </Appear>
  );
}
