import { BrandLogo } from "@/components/shared/brand-logo";
import { PatternBand } from "@/components/shared/pattern-band";
import { TipsButton } from "@/components/shared/tips-button";
import { PlayerBadge } from "@/features/account";
import { ChipBalance } from "@/features/chips";

export function AppHeader() {
  return (
    <header className="w-full">
      <PatternBand className="h-3 w-full phone:h-1.5" />
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 phone:py-1">
        <BrandLogo href="/play" />
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <ChipBalance />
          <TipsButton />
          <PlayerBadge />
        </div>
      </div>
    </header>
  );
}
