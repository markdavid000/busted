"use client";

import type { ReactNode } from "react";
import { TumblingDie } from "@/components/shared/tumbling-die";
import { accountCopy } from "../copy";
import { useWelcomeGate } from "../hooks/use-welcome-gate";
import { ErrorState } from "@/components/shared/error-state";

interface WelcomeGateProps {
  children: ReactNode;
}

export function WelcomeGate({ children }: WelcomeGateProps) {
  const { view, retry } = useWelcomeGate();
  if (view === "page") return children;
  if (view === "failed") {
    return <ErrorState size="large" message={accountCopy.profileProblem} onRetry={retry} />;
  }
  return (
    <div role="status" className="flex flex-col items-center gap-6">
      <TumblingDie className="phone:-my-6 phone:scale-[0.55]" />
      <p className="font-game text-2xl">{accountCopy.gettingReady}</p>
    </div>
  );
}
