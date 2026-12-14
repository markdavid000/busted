import type { ReactNode } from "react";
import { GameIcon } from "@/components/shared/game-icon";
import { LearnLinks } from "@/components/shared/learn-links";
import { RaisedCard } from "@/components/shared/raised-card";
import { TileLink } from "@/components/shared/tile-link";
import { TumblingDie } from "@/components/shared/tumbling-die";
import { siteConfig } from "@/config/site";
import { landingCopy } from "../copy";
import { routes } from "@/config/routes";
import { MOVE_ART } from "./move-art";

interface HeroProps {
  table: ReactNode;
}

export function Hero({ table }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto my-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 phone:gap-4 phone:py-3"
    >
      <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] phone:grid-cols-[0.9fr_1.1fr] phone:gap-4">
        <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left phone:items-start phone:gap-3 phone:text-left">
          <div className="flex items-center gap-5 sm:gap-7 phone:gap-3">
            <TumblingDie className="size-20 shrink-0 sm:size-24 phone:size-14" />
            <h1
              id="hero-title"
              className="text-6xl drop-shadow-[0_4px_0_var(--color-tile-edge)] sm:text-8xl phone:text-5xl"
            >
              {siteConfig.name}
            </h1>
          </div>
          <p className="font-game text-2xl sm:text-3xl phone:text-lg">{landingCopy.tagline}</p>
          <p className="max-w-xl text-lg text-muted-foreground phone:text-sm">
            {landingCopy.explainer}
          </p>
          <TileLink href={routes.play} tone="red" size="large" icon="play">
            {landingCopy.play}
          </TileLink>
        </div>
        <div className="flex justify-center">{table}</div>
      </div>
      <ul
        aria-label={landingCopy.movesLabel}
        className="grid w-full gap-5 sm:grid-cols-3 phone:gap-3"
      >
        {landingCopy.moves.map((move, index) => (
          <li key={move.title}>
            <RaisedCard className="flex h-full flex-col items-start gap-3 p-5 text-left phone:gap-1.5 phone:p-3">
              <span className="flex h-10 items-center">{MOVE_ART[index]}</span>
              <h2 className="font-game text-2xl phone:text-lg">{move.title}</h2>
              <p className="text-muted-foreground phone:text-sm">{move.body}</p>
            </RaisedCard>
          </li>
        ))}
      </ul>
      <div className="sticky bottom-3 z-20 mx-auto flex w-fit max-w-full flex-col items-center gap-3 rounded-2xl border-2 border-tile-edge/30 bg-background/85 px-5 py-3 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.5)] backdrop-blur-sm phone:static">
        <p className="flex items-center justify-center gap-2 text-center text-lg phone:text-sm">
          <GameIcon name="lock" size={28} />
          {landingCopy.fair}
        </p>
        <LearnLinks />
      </div>
    </section>
  );
}
