"use client";

import { bluffAbi } from "@busted/contracts";
import { useDecryptValues } from "@zama-fhe/react-sdk";
import { useState } from "react";
import type { Address, Hex } from "viem";
import { useReadContract } from "wagmi";
import { contracts } from "@/config/chain";
import { useBlockClock } from "@/hooks/use-block-clock";
import { usePermit } from "@/hooks/use-permit";
import { type Face, facesFrom } from "@busted/game";
import { tableCopy } from "../copy";

export type OwnDice =
  | { status: "none" }
  | { status: "loading" }
  | { status: "locked"; unlock: () => void; unlocking: boolean }
  | { status: "failed"; retry: () => void }
  | { status: "ready"; faces: Face[] };

export function useOwnDice({
  id,
  me,
  round,
  inGame,
}: {
  id: bigint;
  me: Address | undefined;
  round: number;
  inGame: boolean;
}): OwnDice {
  const wanted = inGame && me !== undefined;
  const block = useBlockClock();
  const [roundSeen, setRoundSeen] = useState<{ key: string; block: bigint } | null>(null);
  const roundKey = `${id}:${me ?? ""}:${round}`;
  if (block > 0n && roundSeen?.key !== roundKey) setRoundSeen({ key: roundKey, block });
  const readBlock = roundSeen?.key === roundKey ? roundSeen.block : undefined;
  const permit = usePermit({ working: tableCopy.unlockingDice, automatic: false });
  const read = useReadContract({
    address: contracts.bluff,
    abi: bluffAbi,
    functionName: "diceOf",
    args: me ? [id, me] : undefined,
    blockNumber: readBlock,
    scopeKey: `dice-${id}-round-${round}`,
    query: { enabled: wanted },
  });
  const fresh = wanted && !read.isPlaceholderData ? read.data : undefined;
  const [kept, setKept] = useState<{ round: number; handles: readonly Hex[] } | null>(null);
  if (fresh && (kept?.round !== round || kept.handles.join() !== fresh.join())) {
    setKept({ round, handles: fresh });
  }
  const handles = fresh ?? (wanted && kept?.round === round ? kept.handles : undefined);
  const decrypted = useDecryptValues(
    (handles ?? []).map((handle) => ({ encryptedValue: handle, contractAddress: contracts.bluff })),
    { enabled: handles !== undefined && handles.length > 0 && permit.status === "granted" }
  );

  if (!wanted) return { status: "none" };
  if (handles === undefined) {
    return read.isError
      ? { status: "failed", retry: () => void read.refetch() }
      : { status: "loading" };
  }
  if (handles.length === 0) return { status: "ready", faces: [] };
  if (permit.status === "needed") {
    return { status: "locked", unlock: permit.grant, unlocking: permit.granting };
  }
  if (permit.status === "failed") return { status: "failed", retry: permit.retry };
  if (permit.status !== "granted") return { status: "loading" };
  const values = handles.map((handle) => decrypted.data?.[handle]);
  if (values.some((value) => value === undefined)) {
    return decrypted.isError
      ? { status: "failed", retry: () => void decrypted.refetch() }
      : { status: "loading" };
  }
  try {
    return { status: "ready", faces: facesFrom(values) };
  } catch (error) {
    console.error("A die came back as something other than 0 to 5.", error);
    return { status: "failed", retry: () => void decrypted.refetch() };
  }
}
