"use client";

import type { Table } from "@busted/game";
import { usePlayerProfiles } from "@/hooks/use-player-profiles";
import { tableCopy } from "../copy";

export interface SeatNames {
  nameOf: (address: string) => string;
  knownName: (address: string) => string | null;
  avatarOf: (address: string) => string | undefined;
}

export function useSeatNames(table: Table | null): SeatNames {
  const profiles = usePlayerProfiles(
    table?.seats.map((seat) => seat.player) ?? [],
    tableCopy.unnamed
  );
  return {
    nameOf: (address) => {
      if (profiles.status === "failed") return tableCopy.unnamed;
      if (profiles.status === "loading") return "";
      return profiles.profileOf(address)?.name ?? (profiles.pending ? "" : tableCopy.unnamed);
    },
    knownName: (address) =>
      profiles.status === "ready" ? (profiles.profileOf(address)?.name ?? null) : null,
    avatarOf: (address) =>
      profiles.status === "ready" ? profiles.profileOf(address)?.avatarSrc : undefined,
  };
}
