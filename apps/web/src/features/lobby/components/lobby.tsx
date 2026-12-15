"use client";

import type { ReactNode } from "react";
import { ActionButton } from "@/components/shared/action-button";
import { Appear } from "@/components/shared/appear";
import { LearnLinks } from "@/components/shared/learn-links";
import { PatternFrame } from "@/components/shared/pattern-band";
import { lobbyCopy } from "../copy";
import { useLobby } from "../hooks/use-lobby";
import { BuyInPicker } from "./buy-in-picker";
import { CreateTableDialog } from "./create-table-dialog";
import { JoinLinkForm } from "./join-link-form";
import { OpenTablesButton } from "./open-tables-button";
import { OpenTablesDialog } from "./open-tables-dialog";
import { WatchGamesButton } from "./watch-games-button";
import { WatchGamesDialog } from "./watch-games-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { workingLabel } from "@/hooks/use-action";

interface LobbyProps {
  greeting: ReactNode;
}

export function Lobby({ greeting }: LobbyProps) {
  const lobby = useLobby();
  const { sitDown } = lobby;
  const label = (working: string) => workingLabel(sitDown.confirmInWallet, working);
  const busy = sitDown.working;

  return (
    <div className="mb-24 flex max-h-full min-h-0 w-full max-w-4xl flex-col phone:mb-0">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1 pb-2 phone:pb-0">
        {lobby.myTableId.status === "failed" ? (
          <ErrorState
            className="justify-center"
            message={lobbyCopy.yourTableProblem}
            onRetry={lobby.myTableId.retry}
          />
        ) : lobby.myTableId.status === "loading" ? (
          <p
            role="status"
            className="h-40 w-full animate-pulse rounded-2xl bg-muted calm:animate-none"
          >
            <span className="sr-only">{lobbyCopy.findingYourTable}</span>
          </p>
        ) : (
          <PatternFrame className="w-full phone:shrink-0" bodyClassName="phone:px-5 phone:py-3">
            <div className="flex flex-col divide-y-2 divide-dashed divide-tile-edge/30 phone:grid phone:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] phone:gap-x-6 phone:gap-y-3 phone:divide-y-0">
              <div className="flex flex-col gap-8 pb-7 phone:[container-type:inline-size] phone:row-span-2 phone:justify-center phone:gap-3 phone:border-r-2 phone:border-dashed phone:border-tile-edge/30 phone:pr-6 phone:pb-0">
                {greeting}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap justify-center gap-3 phone:flex-col phone:items-stretch phone:@max-[15rem]:[&_button]:px-2 phone:@max-[15rem]:[&_button]:text-sm phone:@max-[15rem]:[&_img]:size-6">
                    <ActionButton
                      tone="red"
                      size="large"
                      icon="play"
                      sound="drum"
                      disabled={busy || lobby.buyInProblem !== null}
                      working={sitDown.findingSeat}
                      workingLabel={label(lobbyCopy.quickPlayWorking)}
                      onClick={lobby.quickPlay}
                    >
                      {lobbyCopy.quickPlay}
                    </ActionButton>
                    <ActionButton
                      tone="green"
                      size="large"
                      icon="rocket"
                      sound="drum"
                      disabled={busy}
                      working={sitDown.callingComputer}
                      workingLabel={label(lobbyCopy.createWorking)}
                      onClick={sitDown.playComputer}
                    >
                      {lobbyCopy.playComputer}
                    </ActionButton>
                  </div>
                  <Appear show={lobby.buyInProblem !== null} swapKey={lobby.buyInProblem ?? ""}>
                    <p className="text-center text-sm text-muted-foreground">
                      {lobby.buyInProblem}
                    </p>
                  </Appear>
                </div>
              </div>
              <div className="flex flex-col gap-5 py-6 phone:[container-type:inline-size] phone:col-start-2 phone:gap-3 phone:py-0">
                <BuyInPicker value={lobby.buyIn} onChange={lobby.chooseBuyIn} disabled={busy} />
                <div className="flex flex-wrap gap-3 phone:flex-nowrap phone:gap-2 phone:@max-[30rem]:gap-1 phone:[&_button]:px-3 phone:[&_button]:text-sm phone:@max-[30rem]:[&_button]:px-1.5 phone:@max-[30rem]:[&_button]:text-xs phone:@max-[30rem]:[&_img]:size-4">
                  <ActionButton
                    tone="blue"
                    icon="plus"
                    disabled={busy}
                    onClick={() => lobby.setCreateOpen(true)}
                  >
                    {lobbyCopy.createTable}
                  </ActionButton>
                  <OpenTablesButton
                    openTables={lobby.openTables}
                    disabled={busy}
                    onOpen={() => lobby.setTablesOpen(true)}
                  />
                  <WatchGamesButton
                    games={lobby.gamesInPlay}
                    disabled={busy}
                    onOpen={() => lobby.setWatchOpen(true)}
                  />
                </div>
              </div>
              <div className="pt-6 phone:col-start-2 phone:pt-0">
                <JoinLinkForm
                  text={lobby.joinLink.text}
                  invalid={lobby.joinLink.invalid}
                  disabled={busy}
                  onChange={lobby.joinLink.change}
                  onSubmit={lobby.joinLink.submit}
                />
              </div>
              <LearnLinks className="pt-6 phone:hidden" />
            </div>
          </PatternFrame>
        )}
      </div>
      <OpenTablesDialog
        open={lobby.tablesOpen}
        onOpenChange={lobby.setTablesOpen}
        openTables={lobby.openTables}
        problemFor={lobby.problemFor}
        busy={busy}
        busyLabel={label(lobbyCopy.joinWorking)}
        onJoin={(table) => sitDown.join({ kind: "join", tableId: table.id, buyIn: table.buyIn })}
        onQuickPlay={lobby.quickPlay}
        onCreate={lobby.createFromTables}
      />
      <WatchGamesDialog
        open={lobby.watchOpen}
        onOpenChange={lobby.setWatchOpen}
        games={lobby.gamesInPlay}
      />
      <CreateTableDialog
        open={lobby.createOpen}
        onOpenChange={lobby.setCreateOpen}
        buyIn={lobby.buyIn}
        onBuyInChange={lobby.chooseBuyIn}
        problem={lobby.buyInProblem}
        working={sitDown.creating}
        workingLabel={label(
          lobby.buyIn === 0n ? lobbyCopy.createWorking : lobbyCopy.createPaidWorking
        )}
        onCreate={lobby.createTable}
      />
    </div>
  );
}
