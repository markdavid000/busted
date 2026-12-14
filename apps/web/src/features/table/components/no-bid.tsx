import { tableCopy } from "../copy";

export function NoBid() {
  return (
    <span className="inline-flex h-12 items-center rounded-2xl border-2 border-dashed border-muted-foreground/50 px-3 font-game text-sm text-muted-foreground phone:h-8 phone:rounded-xl phone:px-2 phone:text-xs">
      {tableCopy.noBidYet}
    </span>
  );
}
