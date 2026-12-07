import Link from "next/link";
import { cn } from "cn";
import { siteConfig } from "@/config/site";
import { DieFace } from "./die";

interface BrandLogoProps {
  href: "/" | "/play";
  className?: string;
}

export function BrandLogo({ href, className }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex shrink-0 items-center gap-2 font-heading text-2xl sm:text-3xl",
        className
      )}
    >
      <DieFace face={5} tone="brand" className="size-6 -rotate-6 sm:size-7" />
      {siteConfig.name}
    </Link>
  );
}
