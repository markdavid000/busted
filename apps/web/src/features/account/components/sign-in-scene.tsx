import { Disclaimer } from "@/components/shared/disclaimer";
import { PatternBackdrop } from "@/components/shared/pattern-backdrop";
import { RaisedCard } from "@/components/shared/raised-card";
import { MenuSheet } from "@/components/shared/menu-sheet";
import { ScreenControls } from "@/components/shared/screen-controls";
import { TumblingDie } from "@/components/shared/tumbling-die";
import { accountCopy } from "../copy";
import { SignInPanel } from "./sign-in-panel";

interface SignInSceneProps {
  next: string | undefined;
}

export function SignInScene({ next }: SignInSceneProps) {
  return (
    <div className="relative isolate flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden px-4 py-6 phone:min-h-full phone:flex-none phone:overflow-visible phone:py-2 phone:pr-[max(1rem,env(safe-area-inset-right))] phone:pl-[max(1.25rem,env(safe-area-inset-left))]">
      <div aria-hidden className="absolute inset-0 -z-20 glow-backdrop" />
      <PatternBackdrop className="-z-10 text-pattern opacity-[0.07]" />
      <ScreenControls className="absolute top-4 right-4 phone:hidden" />
      <MenuSheet className="absolute top-2 right-[max(0.75rem,env(safe-area-inset-right))] z-10" />
      <div className="grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 phone:min-h-full phone:grid-cols-[minmax(0,1fr)_minmax(21rem,1fr)] phone:gap-5">
        <section
          aria-labelledby="welcome-title"
          className="flex flex-col gap-8 phone:[container-type:inline-size] phone:h-full phone:justify-center phone:gap-4"
        >
          <div className="flex items-center gap-6 phone:flex-wrap phone:gap-x-3 phone:gap-y-2">
            <TumblingDie className="size-24 shrink-0 sm:size-28 phone:-m-7 phone:scale-50" />
            <div className="flex flex-col gap-2 phone:contents">
              <h1
                id="welcome-title"
                className="text-6xl drop-shadow-[0_4px_0_var(--color-tile-edge)] sm:text-7xl phone:text-5xl"
              >
                {accountCopy.welcomeTitle}
              </h1>
              <p className="font-game text-xl sm:text-2xl phone:basis-full phone:text-base phone:whitespace-nowrap phone:@max-[19.5rem]:text-sm">
                {accountCopy.welcomeTagline}
              </p>
            </div>
          </div>
          <div className="hidden gap-5 sm:grid sm:grid-cols-3 phone:hidden">
            {accountCopy.welcomeSteps.map((step) => (
              <RaisedCard key={step.title} className="p-5">
                <h3 className="text-xl">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
              </RaisedCard>
            ))}
          </div>
          <Disclaimer className="hidden text-left phone:block" />
        </section>
        <div className="flex justify-center lg:justify-end phone:items-center phone:pr-12">
          <SignInPanel next={next} />
        </div>
      </div>
    </div>
  );
}
