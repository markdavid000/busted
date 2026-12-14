import { siteConfig } from "@/config/site";
import { sharedCopy } from "./copy";
import { DieFace } from "./die";
import { PatternBackdrop } from "./pattern-backdrop";
import { PatternBand, PatternFrame } from "./pattern-band";

const TITLE_ID = "turn-card-title";

function TippingPhone() {
  return (
    <div
      aria-hidden
      className="relative flex h-32 w-32 animate-tip-sideways items-center justify-center calm:-rotate-90 calm:animate-none"
    >
      <div className="relative flex h-28 w-16 items-center justify-center rounded-2xl border-4 border-board-edge bg-board shadow-[0_5px_0_0_var(--color-board-edge),0_12px_18px_-8px_rgb(0_0_0/0.5)]">
        <span className="absolute top-1.5 h-1.5 w-5 rounded-full bg-board-edge" />
        <DieFace face={5} tone="brand" className="size-8 -rotate-6" />
      </div>
    </div>
  );
}

export function TurnCard() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      className="fixed inset-0 z-[100] hidden flex-col items-center justify-center overflow-hidden bg-background px-6 phone-upright:flex phone-upright:justify-start phone-upright:overflow-y-auto phone-upright:py-6"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 glow-backdrop" />
      <PatternBackdrop className="-z-10 text-pattern opacity-[0.07]" />
      <PatternBand className="absolute inset-x-0 top-0 h-3 w-full" />
      <PatternFrame
        className="w-full max-w-sm phone-upright:my-auto phone-upright:shrink-0"
        bodyClassName="flex flex-col items-center gap-4 px-6 py-6 text-center"
      >
        <TippingPhone />
        <h2 id={TITLE_ID} className="text-3xl leading-tight">
          {sharedCopy.turnTitle}
        </h2>
        <p className="text-base text-muted-foreground">{sharedCopy.turnBody}</p>
        <p className="mt-1 flex items-center gap-2 font-heading text-2xl">
          <DieFace face={5} tone="brand" className="size-6 -rotate-6" />
          {siteConfig.name}
        </p>
      </PatternFrame>
      <PatternBand className="absolute inset-x-0 bottom-0 h-3 w-full" />
    </div>
  );
}
