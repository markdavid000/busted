import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { HistoryGame } from "../../lib/game-log";
import { PastGameDetails } from "./past-game-details";

interface PastGameDialogProps {
  game: HistoryGame | null;
  nameOf: (address: string) => string;
  faceOf: (address: string) => string | undefined;
  onClose: () => void;
}

export function PastGameDialog({ game, nameOf, faceOf, onClose }: PastGameDialogProps) {
  return (
    <Dialog open={game !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-2xl">
        {game ? <PastGameDetails game={game} nameOf={nameOf} faceOf={faceOf} /> : null}
      </DialogContent>
    </Dialog>
  );
}
