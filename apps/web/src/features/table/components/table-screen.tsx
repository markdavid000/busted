"use client";

import { notFound } from "next/navigation";
import { Appear } from "@/components/shared/appear";
import { tableCopy } from "../copy";
import { useTable } from "../hooks/use-table";
import { GameScreen } from "./game-screen";
import { screenFrameVariants } from "./table-variants";
import { TableLoading } from "./table-loading";
import { WaitingScreen } from "./waiting-screen";
import { ErrorState } from "@/components/shared/error-state";

const IN_GAME = new Set(["playing", "revealing", "finished"]);

interface TableScreenProps {
  id: bigint;
}

export function TableScreen({ id }: TableScreenProps) {
  const read = useTable(id);

  if (read.status === "not-found") notFound();
  if (read.status === "failed") {
    return <ErrorState size="large" message={tableCopy.problem} onRetry={read.retry} />;
  }
  if (read.status !== "ready") return <TableLoading />;

  const inGame = IN_GAME.has(read.table.status);
  return (
    <Appear show swapKey={inGame ? "game" : "waiting"} className={screenFrameVariants()}>
      {inGame ? <GameScreen id={id} /> : <WaitingScreen id={id} />}
    </Appear>
  );
}
