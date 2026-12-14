"use client";

import Link from "next/link";
import { ActionButton } from "@/components/shared/action-button";
import { Disclaimer } from "@/components/shared/disclaimer";
import type { GameIconName } from "@/components/shared/game-icon";
import { PatternFrame } from "@/components/shared/pattern-band";
import { accountCopy } from "../copy";
import { type SignInMethod, useSignIn } from "../hooks/use-sign-in";
import { routes } from "@/config/routes";

const METHODS: {
  method: SignInMethod;
  label: string;
  tone: "red" | "blue";
  icon: GameIconName;
}[] = [
  { method: "google", label: accountCopy.google, tone: "red", icon: "lock" },
  { method: "email", label: accountCopy.email, tone: "blue", icon: "chat-bubble" },
];

interface SignInPanelProps {
  next: string | undefined;
}

export function SignInPanel({ next }: SignInPanelProps) {
  const { ready, state, signIn } = useSignIn(next);
  const busy = !ready || state.kind === "working";

  return (
    <PatternFrame
      className="w-full max-w-md phone:[container-type:inline-size]"
      bodyClassName="phone:px-5 phone:py-3 phone:@max-[19rem]:px-3 phone:@max-[19rem]:[&_button]:px-3 phone:@max-[19rem]:[&_button]:text-base"
    >
      <div className="flex flex-col gap-5 py-2 phone:gap-2.5 phone:py-0">
        <h2 className="text-center text-4xl phone:text-2xl">{accountCopy.signInTitle}</h2>
        <p className="text-center text-base text-muted-foreground phone:text-sm">
          {accountCopy.signInIntro}
        </p>
        <div className="flex flex-col gap-4 phone:gap-2.5" aria-busy={busy}>
          {METHODS.map(({ method, label, tone, icon }) => (
            <ActionButton
              key={method}
              tone={tone}
              icon={icon}
              size="large"
              disabled={busy}
              working={state.kind === "working" && state.method === method}
              workingLabel={accountCopy.signingIn}
              onClick={() => signIn(method)}
            >
              {label}
            </ActionButton>
          ))}
          <button
            type="button"
            data-variant="link"
            disabled={busy}
            onClick={() => signIn("wallet")}
            className="self-center rounded-md px-2 py-1 text-base font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:outline-none disabled:opacity-60"
          >
            {state.kind === "working" && state.method === "wallet"
              ? accountCopy.signingIn
              : accountCopy.ownWallet}
          </button>
        </div>
        <Link
          href={routes.privacy}
          className="self-center rounded-md px-2 py-1 text-sm font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:outline-none phone:hidden"
        >
          {accountCopy.privacy}
        </Link>
        <Disclaimer className="phone:hidden" />
        {state.kind === "working" && state.method === "returning" && (
          <p role="status" className="text-center font-game text-lg">
            {accountCopy.signingIn}
          </p>
        )}
      </div>
    </PatternFrame>
  );
}
