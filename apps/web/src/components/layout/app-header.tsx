import { BrandLogo } from "@/components/shared/brand-logo";
import { MenuSheet } from "@/components/shared/menu-sheet";
import { PatternBand } from "@/components/shared/pattern-band";
import { TipsButton } from "@/components/shared/tips-button";
import { PlayerBadge } from "@/features/account";
import { ChipBalance } from "@/features/chips";

export function AppHeader() {
  return (
    <header className="w-full">
      <PatternBand className="h-3 w-full phone:h-1" />
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 phone:gap-2 phone:py-1 phone:pr-[max(0.75rem,env(safe-area-inset-right))] phone:pl-[max(0.75rem,env(safe-area-inset-left))]">
        <BrandLogo href="/play" />
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <ChipBalance />
          <TipsButton className="phone:hidden" />
          <PlayerBadge />
          <MenuSheet />
        </div>
      </div>
    </header>
  );
}
