import { cn } from "cn";
import Link from "next/link";
import { sharedCopy } from "./copy";
import { Disclaimer } from "./disclaimer";
import { TileLink } from "./tile-link";
import { routes } from "@/config/routes";

interface LearnLinksProps {
  className?: string;
  tileSize?: "small" | "medium";
  withPrivacy?: boolean;
}

export function LearnLinks({ className, tileSize, withPrivacy = true }: LearnLinksProps) {
  return (
    <nav
      aria-label={sharedCopy.learnMore}
      className={cn("flex flex-wrap items-center justify-center gap-3", className)}
    >
      <TileLink href={routes.howToPlay} tone="yellow" icon="chat-bubble" size={tileSize}>
        {sharedCopy.howToPlay}
      </TileLink>
      <TileLink href={routes.fairness} tone="blue" icon="lock" size={tileSize}>
        {sharedCopy.whyFair}
      </TileLink>
      {withPrivacy ? (
        <Link
          href={routes.privacy}
          className="basis-full rounded-md px-2 py-1 text-center text-sm font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:outline-none phone:px-0 phone:text-left"
        >
          {sharedCopy.privacy}
        </Link>
      ) : null}
      <Disclaimer className="basis-full phone:mt-2 phone:text-left phone:text-[0.8125rem] phone:font-semibold phone:text-foreground/85" />
    </nav>
  );
}
