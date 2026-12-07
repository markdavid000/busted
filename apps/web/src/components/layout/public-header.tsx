import { BrandLogo } from "@/components/shared/brand-logo";
import { PatternBand } from "@/components/shared/pattern-band";
import { ScreenControls } from "@/components/shared/screen-controls";

export function PublicHeader() {
  return (
    <header className="w-full">
      <PatternBand className="h-3 w-full" />
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <BrandLogo href="/" />
        <ScreenControls />
      </div>
    </header>
  );
}
