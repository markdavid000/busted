"use client";

import { notify } from "@/lib/notify";
import { tableLink } from "@/lib/table-links";
import { tableCopy } from "../copy";
import type { InviteCode } from "./use-invite-code";

export function useCopyInvite(id: bigint, invite: InviteCode) {
  return () => {
    if (invite.status === "locked") return invite.unlock();
    if (invite.status === "failed") return invite.retry();
    if (invite.status !== "ready") return;
    navigator.clipboard.writeText(tableLink(window.location.origin, id, invite.code)).then(
      () => notify.success(tableCopy.inviteCopied, { id: "invite" }),
      (error: unknown) => {
        console.error("The invite link could not be copied.", error);
        notify.error(tableCopy.inviteCopyProblem, { id: "invite" });
      }
    );
  };
}
