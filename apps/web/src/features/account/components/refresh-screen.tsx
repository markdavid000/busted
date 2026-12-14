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
    <div role="status" className="flex flex-col items-center gap-6">
      <TumblingDie className="phone:-my-6 phone:scale-[0.55]" />
      <p className="font-game text-2xl">{accountCopy.refreshing}</p>
    </div>
  );
}
