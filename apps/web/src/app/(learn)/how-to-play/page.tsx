import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { HowToPlay } from "@/features/rules";
import { routes } from "@/config/routes";

export const metadata: Metadata = pageMetadata({
  title: "How to play",
  description:
    "The rules of Busted: roll in secret, guess how many dice show a number, and call out the liars.",
  path: routes.howToPlay,
});

export default function HowToPlayPage() {
  return <HowToPlay />;
}
