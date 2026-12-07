"use client";

import { ActionButton } from "@/components/shared/action-button";
import { tableCopy } from "../copy";
import type { InviteCode } from "../hooks/use-invite-code";
import { RetryButton } from "@/components/shared/retry-button";

interface CopyInviteButtonProps {
  invite: InviteCode["status"];
  unlocking: boolean;
  onPress: () => void;
}

export function CopyInviteButton({ invite, unlocking, onPress }: CopyInviteButtonProps) {
  if (invite === "locked") {
    return (
      <ActionButton
        tone="yellow"
        icon="lock"
        working={unlocking}
        workingLabel={tableCopy.unlockingInvite}
        onClick={onPress}
      >
        {tableCopy.unlockInvite}
      </ActionButton>
    );
  }
  if (invite === "failed") {
    return <RetryButton title={tableCopy.inviteProblem} onClick={onPress} />;
  }
  return (
    <ActionButton
      tone="blue"
      icon="copy"
      disabled={invite === "loading"}
      working={invite === "loading"}
      workingLabel={tableCopy.gettingInvite}
      onClick={onPress}
    >
      {tableCopy.copyInvite}
    </ActionButton>
  );
}
