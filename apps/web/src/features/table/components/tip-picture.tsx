import { DieFace } from "@/components/shared/die";
import { GameIcon } from "@/components/shared/game-icon";
import type { Tip } from "../lib/tips";

interface TipPictureProps {
  tip: Tip;
}

export function TipPicture({ tip }: TipPictureProps) {
  if (tip === "call-bluff") return <GameIcon name="megaphone" size={56} />;
  const face = tip === "wild-ones" ? 1 : tip === "at-least" ? 4 : 5;
  return <DieFace face={face} className="size-14" />;
}
