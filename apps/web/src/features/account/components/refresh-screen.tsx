"use client";

import { TumblingDie } from "@/components/shared/tumbling-die";
import { accountCopy } from "../copy";
import { useRefreshSession } from "../hooks/use-refresh-session";

interface RefreshScreenProps {
  next: string | undefined;
}

export function RefreshScreen({ next }: RefreshScreenProps) {
  useRefreshSession(next);
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-6 phone:my-auto phone:gap-3 phone:py-4"
    >
      <TumblingDie className="phone:-mt-4 phone:-mb-1 phone:scale-[0.55]" />
      <p className="font-game text-2xl">{accountCopy.refreshing}</p>
    </div>
  );
}
