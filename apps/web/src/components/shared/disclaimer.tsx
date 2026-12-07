import { cn } from "cn";
import { sharedCopy } from "./copy";

interface DisclaimerProps {
  className?: string;
}

export function Disclaimer({ className }: DisclaimerProps) {
  return (
    <p className={cn("text-center text-xs text-muted-foreground", className)}>
      {sharedCopy.disclaimer}
    </p>
  );
}
