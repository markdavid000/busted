"use client";

import { cn } from "cn";
import { RetryButton } from "./retry-button";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  size?: "large" | "small";
  className?: string;
}

export function ErrorState({ message, onRetry, size = "small", className }: ErrorStateProps) {
  if (size === "large") {
    return (
      <div className={cn("flex flex-col items-center gap-5 text-center", className)}>
        <p className="font-game text-2xl">{message}</p>
        <RetryButton onClick={onRetry} />
      </div>
    );
  }
  return (
    <div className={cn("flex flex-wrap items-center gap-3 text-base", className)}>
      <p>{message}</p>
      <RetryButton size="small" onClick={onRetry} />
    </div>
  );
}
