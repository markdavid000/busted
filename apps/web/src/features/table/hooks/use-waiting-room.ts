"use client";

import { bluffAbi } from "@busted/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateBalanceQueries } from "@zama-fhe/sdk/query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Address } from "viem";
import { contracts } from "@/config/chain";
import { routes } from "@/config/routes";
import { anyConfirming, anyWorking, useAction } from "@/hooks/use-action";
import { useFollowChain } from "@/hooks/use-block-clock";
import { useChipBalance } from "@/hooks/use-chip-balance";
import { callComputer } from "@/hooks/use-computer-call";
import { useMyAddress } from "@/hooks/use-my-address";
import { useForgetMyTable, useMyTableId } from "@/hooks/use-my-table-id";
import { useNow } from "@/hooks/use-now";
import { useProveInvite } from "@/hooks/use-prove-invite";
import { useSendMove } from "@/hooks/use-send-move";
import { useTakeSeat } from "@/hooks/use-take-seat";
import { toKnownBalance, whyUnaffordable } from "@/lib/chips";
import { isComputerPlayer } from "@/lib/computer-players";
import { invalidateSeatReads, invalidateSeatReadsBesideTable } from "@/lib/contract-reads";
import { markLeftTable } from "@/lib/left-tables";
import {
  COMPUTER_WAIT_MS,
  MIN_PLAYERS,
  type Table,
  freeSeats,
  notReady,
  sameAddress,
} from "@busted/game";
import { tableCopy } from "../copy";
import { joinProblem } from "../lib/join-problem";
import { type Role, nextStep } from "../lib/next-step";
import { computerSatAt, rememberComputerAt } from "../lib/remembered-computer";
import { useComputerArrival } from "./use-computer-arrival";
import { useCopyInvite } from "./use-copy-invite";
import { useForgetWhenOver } from "./use-forget-when-over";
import { useInviteCode } from "./use-invite-code";
import { useLeaveTable } from "./use-leave-table";
import { useLinkInvite } from "./use-link-invite";
import { usePendingMove } from "./use-pending-move";
import { useSeatNames } from "./use-seat-names";
import { useTable } from "./use-table";
import { useTableEvents } from "./use-table-events";
import { useTableKeeper } from "./use-table-keeper";
import { useWorkingNotice } from "./use-working-notice";

const TICK_MS = 1_000;

export type WaitingRoomState = NonNullable<ReturnType<typeof useWaitingRoom>["view"]>;

function roleOf(table: Table, me: string | undefined): Role {
  const seat = table.seats.find((entry) => sameAddress(entry.player, me));
  if (!seat) return "visitor";
  return seat.isHost ? "host" : "guest";
}

export function useWaitingRoom(id: bigint) {
  useFollowChain();
  const router = useRouter();
  const forgetMyTable = useForgetMyTable();
  const queryClient = useQueryClient();
  const me = useMyAddress();
  const read = useTable(id, { onScreen: true });
  const live = read.status === "ready" ? read.table : null;
  const [departingFrom, setDepartingFrom] = useState<Table | null>(null);
  const table = departingFrom ?? live;

  async function departWith(run: () => Promise<unknown>) {
    setDepartingFrom(live);
    try {
      return await run();
    } catch (error) {
      setDepartingFrom(null);
      throw error;
    }
  }
  const { computerComing } = useComputerArrival(table);
  useForgetWhenOver(id, table?.status === "cancelled" || table?.status === "finished");
  const names = useSeatNames(table);
  useTableEvents({
    id,
    me,
    host: table?.host,
    nameOf: names.knownName,
    departing: departingFrom !== null,
    waiting: table?.status === "waiting",
  });
  const [hadComputer, setHadComputer] = useState(() => computerSatAt(id));
  useEffect(() => {
    if (hadComputer) rememberComputerAt(id);
  }, [hadComputer, id]);
  useWorkingNotice(`checking-${id}`, tableCopy.checkingPaid, table?.status === "verifying");
  const sendMove = useSendMove();
  const takeSeat = useTakeSeat();
  const proveInvite = useProveInvite();
  const seated = table !== null && roleOf(table, me) !== "visitor";
  const invite = useInviteCode({ id, isPrivate: table?.isPrivate ?? false, canRead: seated });
  const copyInvite = useCopyInvite(id, invite);
  const linkCode = useLinkInvite();
  const [joinStep, setJoinStep] = useState<"invite" | "seat">("seat");
  const myTable = useMyTableId();
  const balance = useChipBalance({ working: tableCopy.gettingReady });
  const now = useNow(TICK_MS, table !== null && table.deadline > 0);
  useTableKeeper({ table, me, now });
  const pendingReady = usePendingMove<boolean>(read.status === "ready" ? read.readAt : null);

  const ready = useAction({
    id: "ready",
    working: tableCopy.gettingReady,
    quiet: true,
    run: (report, next: boolean) =>
      pendingReady.track(next, () =>
        sendMove(
          { address: contracts.bluff, abi: bluffAbi, functionName: "setReady", args: [id, next] },
          report
        )
      ),
  });

  const [startSent, setStartSent] = useState(false);
  const start = useAction({
    id: "start",
    working: tableCopy.starting,
    run: (report) =>
      sendMove(
        { address: contracts.bluff, abi: bluffAbi, functionName: "startTable", args: [id] },
        report
      ),
    onDone: () => setStartSent(true),
  });

  const remove = useAction({
    id: "remove-player",
    working: tableCopy.removing,
    run: (report, player: Address) =>
      sendMove(
        {
          address: contracts.bluff,
          abi: bluffAbi,
          functionName: "removeUnready",
          args: [id, player],
        },
        report
      ),
    onDone: () => invalidateBalanceQueries(queryClient, contracts.chips),
  });

  const leave = useLeaveTable(id, {
    departWith,
    onDone: () => {
      markLeftTable(id);
      void invalidateSeatReadsBesideTable(queryClient);
      router.replace(routes.play);
    },
  });

  const close = useAction({
    id: "close",
    working: tableCopy.closing,
    run: (report) =>
      departWith(() =>
        sendMove(
          { address: contracts.bluff, abi: bluffAbi, functionName: "cancelTable", args: [id] },
          report
        )
      ),
    onDone: () => {
      markLeftTable(id);
      forgetMyTable(id);
      invalidateBalanceQueries(queryClient, contracts.chips);
      router.replace(routes.play);
    },
  });

  const [seatTaken, setSeatTaken] = useState(false);
  const join = useAction({
    id: "join",
    working: tableCopy.joining,
    run: async (report, buyIn: bigint, code: bigint | null) => {
      if (code !== null) {
        setJoinStep("invite");
        await proveInvite(id, code, report);
      }
      setJoinStep("seat");
      return takeSeat({ kind: "join", tableId: id, buyIn }, report);
    },
    onDone: () => {
      setSeatTaken(true);
      invalidateBalanceQueries(queryClient, contracts.chips);
      void invalidateSeatReads(queryClient);
    },
  });

  if (!table) return { read, view: null };

  const role = roleOf(table, me);
  const seats = table.seats.map((seat) => {
    const isMe = sameAddress(seat.player, me);
    return {
      ...seat,
      ready: isMe && pendingReady.shown !== null ? pendingReady.shown : seat.ready,
      isMe,
      isComputer: isComputerPlayer(seat.player),
      name: names.nameOf(seat.player),
      avatarSrc: names.avatarOf(seat.player),
    };
  });
  const shown: Table = { ...table, seats };
  const computerSeat = seats.find((seat) => seat.isComputer);
  if (computerSeat && !hadComputer) setHadComputer(true);
  const stillWaiting = table.status === "waiting";
  const unaffordable = whyUnaffordable(table.buyIn, toKnownBalance(balance));
  const mine = seats.find((seat) => seat.isMe);
  const timeLeft = Math.max(table.deadline - now, 0);
  if (startSent && !stillWaiting) setStartSent(false);
  const starting = start.working || (startSent && stillWaiting);

  return {
    read,
    view: {
      table: shown,
      role,
      line: nextStep(shown, role, me, names.nameOf),
      seats,
      freeSeats: freeSeats(table),
      timeLeft,
      timeUp: stillWaiting && timeLeft === 0,
      myReady: mine?.ready ?? false,
      canStart:
        role === "host" &&
        stillWaiting &&
        table.seats.length >= MIN_PLAYERS &&
        notReady(shown).length === 0,
      joinProblem: joinProblem({
        table,
        seatTaken,
        seatedAt: myTable.status === "ready" ? myTable.id : null,
        hasInviteCode: linkCode !== null,
        unaffordable,
      }),
      checkingChips: unaffordable === "checking",
      busy: starting || anyWorking(ready, leave, close, join, remove),
      confirm: anyConfirming(ready, start, leave, close, join, remove),
      toggling: ready.working,
      starting,
      leaving: leave.working,
      removing: remove.working,
      canRemove: (player: string) =>
        role === "host" &&
        stillWaiting &&
        table.seats.some((seat) => sameAddress(seat.player, player) && !seat.isHost && !seat.ready),
      removePlayer: (player: Address) => remove.start(player),
      closing: close.working,
      joining: join.working || (seatTaken && role === "visitor"),
      joinStep,
      invite: invite.status,
      unlockingInvite: invite.status === "locked" && invite.unlocking,
      computerComing,
      computerWait:
        stillWaiting && computerSeat
          ? tableCopy.computerWaits(
              computerSeat.name || tableCopy.theComputer,
              COMPUTER_WAIT_MS / 60_000
            )
          : null,
      computerLeft:
        hadComputer && !computerSeat && stillWaiting && role !== "visitor" && freeSeats(table) > 0,
      callComputer: () => callComputer(table.id),
      toggleReady: () => ready.start(!(mine?.ready ?? false)),
      start: start.start,
      leave: leave.start,
      close: close.start,
      join: () => join.start(table.buyIn, table.isPrivate ? linkCode : null),
      copyInvite,
    },
  };
}
