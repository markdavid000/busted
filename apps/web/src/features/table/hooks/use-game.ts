"use client";

import { bluffAbi } from "@busted/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateBalanceQueries } from "@zama-fhe/sdk/query";
import { useState } from "react";
import { contracts } from "@/config/chain";
import { anyConfirming, anyWorking, useAction } from "@/hooks/use-action";
import { useBlockClock, useFollowChain } from "@/hooks/use-block-clock";
import { useMyAddress } from "@/hooks/use-my-address";
import { useNow } from "@/hooks/use-now";
import { useSendMove } from "@/hooks/use-send-move";
import { invalidateSeatReads } from "@/lib/contract-reads";
import {
  GAME_CLOCK_MS,
  WILD_FACE,
  bidChance,
  bidRisk,
  type Bid,
  isValidFace,
  quickPicks,
  sameAddress,
} from "@busted/game";
import { tableCopy } from "../copy";
import type { GameEnding } from "../lib/game-end";
import { gameLine } from "../lib/game-line";
import { gameSeats, revealView } from "../lib/game-view-model";
import { potOf, shareOf } from "../lib/payout";
import { revealNotice } from "../lib/reveal-notice";
import type { PlacedBid } from "../lib/table-events";
import { useBidChoice } from "./use-bid-choice";
import { useCoachTips } from "./use-coach-tips";
import { useForgetWhenOver } from "./use-forget-when-over";
import { useGameEnd } from "./use-game-end";
import { useLeaveTable } from "./use-leave-table";
import { useOwnDice } from "./use-own-dice";
import { usePendingMove } from "./use-pending-move";
import { useResultsTiming } from "./use-results-timing";
import { useRevealFlow } from "./use-reveal-flow";
import { useTableRoundHistory } from "./use-round-history";
import { useSeatNames } from "./use-seat-names";
import { useTable } from "./use-table";
import { useTableEvents } from "./use-table-events";
import { useTableKeeper } from "./use-table-keeper";
import { useWorkingNotice } from "./use-working-notice";

const TICK_MS = 1_000;
const TURN_GRACE_MS = 15_000;
const TIME_LOW_MS = 10_000;
const TURN_SHOWN_MS = 60_000;

export type GameState = NonNullable<ReturnType<typeof useGame>["view"]>;

export function useGame(id: bigint) {
  useFollowChain();
  const block = useBlockClock();
  const queryClient = useQueryClient();
  const me = useMyAddress();
  const read = useTable(id, { onScreen: true });
  const table = read.status === "ready" ? read.table : null;
  const finished = table?.status === "finished";
  useForgetWhenOver(id, finished);
  const names = useSeatNames(table);
  const noticeName = (address: string) => names.nameOf(address) || tableCopy.unnamed;
  const now = useNow(TICK_MS, table !== null);
  const reveal = useRevealFlow({ id, table, block, now });

  const [liveEnd, setLiveEnd] = useState<GameEnding | null>(null);
  const [roundBids, setRoundBids] = useState<{ round: number; bids: Record<string, Bid> }>({
    round: 0,
    bids: {},
  });
  useTableEvents({
    id,
    me,
    host: table?.host,
    nameOf: names.knownName,
    onBidPlaced: (placed: PlacedBid) => {
      const { face } = placed;
      if (!isValidFace(face)) return;
      setRoundBids((previous) => ({
        round: placed.round,
        bids: {
          ...(previous.round === placed.round ? previous.bids : {}),
          [placed.player.toLowerCase()]: { quantity: placed.quantity, face },
        },
      }));
    },
    onRoundSettled: reveal.settle,
    onGameEnded: (ending) => {
      setLiveEnd(ending);
      if (table !== null && table.buyIn > 0n)
        invalidateBalanceQueries(queryClient, contracts.chips);
    },
  });
  useTableKeeper({ table, me, now });
  const sendMove = useSendMove();
  const mySeat = table ? table.seats.findIndex((seat) => sameAddress(seat.player, me)) : -1;
  const stillIn = table?.seats[mySeat]?.isActive === true;
  const inPlay = table !== null && (table.status === "playing" || table.status === "revealing");
  const dice = useOwnDice({ id, me, round: table?.round ?? 0, inGame: inPlay && stillIn });
  const ownFaces = dice.status === "ready" ? dice.faces : [];

  const [finishedAt, setFinishedAt] = useState(0n);
  if (finished && finishedAt === 0n && block > 0n) setFinishedAt(block);
  const end = useGameEnd({ id, finished, live: liveEnd, seenAt: finishedAt });
  const shownResult = reveal.openResult;
  const showResults = useResultsTiming({
    inPlay,
    finished,
    endKnown: end.status !== "loading",
    lastRevealShown: shownResult !== null,
    holdReveal: reveal.holdReveal,
    now,
  });
  useWorkingNotice(
    `reveal-${id}`,
    revealNotice(
      reveal.snapshot && {
        bidder: reveal.snapshot.bidderPlayer,
        caller: reveal.snapshot.callerPlayer,
      },
      me,
      noticeName
    ),
    table?.status === "revealing" || reveal.awaitingResult
  );

  const pendingBid = usePendingMove<Bid>(read.status === "ready" ? read.readAt : null);
  const shownBid = pendingBid.shown ?? table?.bid ?? null;
  const choice = useBidChoice(shownBid, table?.diceInPlay ?? 0, ownFaces);

  const placeBid = useAction({
    id: "bid",
    working: tableCopy.placingBid,
    run: async (report, bid: Bid) => {
      const receipt = await pendingBid.track(bid, () =>
        sendMove(
          {
            address: contracts.bluff,
            abi: bluffAbi,
            functionName: "placeBid",
            args: [id, bid.quantity, bid.face],
          },
          report
        )
      );
      choice.clear();
      return receipt;
    },
  });

  const [calledIn, setCalledIn] = useState<number | null>(null);
  const callBluff = useAction({
    id: "call",
    working: tableCopy.callingBluff,
    run: async (report, round: number) => {
      const receipt = await sendMove(
        { address: contracts.bluff, abi: bluffAbi, functionName: "callBluff", args: [id] },
        report
      );
      setCalledIn(round);
      return receipt;
    },
  });

  const [left, setLeft] = useState(false);
  const leave = useLeaveTable(id, {
    onDone: () => {
      setLeft(true);
      void invalidateSeatReads(queryClient);
    },
  });

  const callLanding = table?.status === "playing" && calledIn === table.round;
  const myTurnHeld = pendingBid.shown !== null || callLanding;
  const myTurn =
    table?.status === "playing" &&
    stillIn &&
    table.turn === mySeat &&
    !reveal.holdReveal &&
    !myTurnHeld;

  const hiddenDice = Math.max((table?.diceInPlay ?? 0) - ownFaces.length, 0);
  const riskOf = (bid: Bid) => bidRisk(bidChance(bid, ownFaces, hiddenDice));
  const coachChoice = myTurn && dice.status === "ready" ? choice.choice : null;
  const safer = coachChoice
    ? (quickPicks(shownBid, table?.diceInPlay ?? 0, ownFaces).find(
        (pick) =>
          riskOf(pick) === "safe" &&
          (pick.quantity !== coachChoice.quantity || pick.face !== coachChoice.face)
      ) ?? null)
    : null;
  useCoachTips({
    myTurn,
    choice: coachChoice,
    risk: coachChoice ? riskOf(coachChoice) : null,
    safer,
    onPick: choice.pick,
  });

  const shownBidder =
    pendingBid.shown !== null
      ? (me ?? null)
      : table?.bid
        ? (table.seats[table.bid.bidder]?.player ?? null)
        : null;
  const history = useTableRoundHistory(table, table?.status === "playing", {
    bid: shownBid,
    bidder: shownBidder,
  });

  if (!table) return { read, view: null };

  const nameOfSeat = (seat: number) => {
    const player = table.seats[seat]?.player;
    return player ? noticeName(player) : tableCopy.unnamed;
  };
  const turnLeft =
    table.status === "playing" ? Math.max(table.deadline - TURN_GRACE_MS - now, 0) : 0;
  const pot = potOf(table.buyIn, table.seats.length);
  const { reveal: revealed, revealedDice } = revealView({
    result: shownResult,
    snapshot: reveal.snapshot,
    me,
    mySeat,
    nameOf: noticeName,
    nameOfSeat,
  });
  const leaveSettled =
    left && (finished ? end.status !== "loading" : !(table.seats[mySeat]?.isActive ?? false));
  const chosen = myTurn ? choice.choice : null;
  const chainBids =
    history.status === "ready"
      ? (history.rounds.find((round) => round.round === table.round)?.bids ?? [])
      : [];

  return {
    read,
    view: {
      table,
      seats: gameSeats({
        table,
        mySeat,
        turnPaused: reveal.holdReveal,
        myTurnHeld,
        myPendingBid: pendingBid.shown,
        liveBids: roundBids.round === table.round ? roundBids.bids : {},
        chainBids,
        nameOf: names.nameOf,
        avatarOf: names.avatarOf,
      }),
      mySeat,
      watching: mySeat < 0,
      stillIn,
      myTurn,
      line:
        pendingBid.shown !== null ? placeBid.label : gameLine(table, mySeat, stillIn, nameOfSeat),
      bid: shownBid,
      bidderName:
        pendingBid.shown !== null
          ? nameOfSeat(mySeat)
          : table.bid
            ? nameOfSeat(table.bid.bidder)
            : null,
      bidder: shownBidder,
      history,
      choice,
      matching:
        chosen !== null ? ownFaces.map((face) => face === chosen.face || face === WILD_FACE) : null,
      dice,
      turnLeft,
      turnFraction: Math.min(turnLeft / TURN_SHOWN_MS, 1),
      turnLow: turnLeft > 0 && turnLeft <= TIME_LOW_MS,
      clockLeft: table.startedAt > 0 ? Math.max(table.startedAt + GAME_CLOCK_MS - now, 0) : 0,
      pot,
      reveal: revealed,
      revealedDice,
      dismissReveal: reveal.dismiss,
      boardRevealed: table.status === "revealing" || reveal.holdReveal,
      boardRound: reveal.holdReveal
        ? reveal.resultOpen
          ? reveal.resultRound
          : reveal.calledRound
        : table.round,
      end,
      myShare: end.status === "ready" && me ? shareOf(pot, end.winners, me) : null,
      winnerNames:
        end.status === "ready"
          ? end.winners.map((winner) =>
              sameAddress(winner, me) ? tableCopy.you : noticeName(winner)
            )
          : [],
      iWon: end.status === "ready" && end.winners.some((winner) => sameAddress(winner, me)),
      showResults: left ? leaveSettled : showResults,
      left,
      placing: placeBid.working,
      calling: callBluff.working,
      leaving: leave.working,
      busy: anyWorking(placeBid, callBluff, leave),
      confirm: anyConfirming(placeBid, callBluff, leave),
      placeBid: placeBid.start,
      callBluff: () => callBluff.start(table.round),
      leave: () => leave.start(),
    },
  };
}
