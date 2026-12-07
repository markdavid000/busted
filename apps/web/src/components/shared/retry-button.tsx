"use client";

import type { ComponentProps } from "react";
import { actionCopy } from "@/lib/copy";
import { ActionButton } from "./action-button";

type RetryButtonProps = Omit<ComponentProps<typeof ActionButton>, "children" | "tone" | "icon">;

export function RetryButton(props: RetryButtonProps) {
  return (
    <ActionButton tone="quiet" icon="target" {...props}>
      {actionCopy.tryAgain}
    </ActionButton>
  );
}
