"use client";

import { cn } from "cn";
import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { showTips } from "@/lib/tips-request";
import { ActionButton } from "./action-button";
import { sharedCopy } from "./copy";
import { LearnLinks } from "./learn-links";
import { PatternFrame } from "./pattern-band";
import { ScreenControls } from "./screen-controls";

interface MenuSheetProps {
  className?: string;
}

export function MenuSheet({ className }: MenuSheetProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <ActionButton
          tone="quiet"
          size="small"
          icon="setting"
          aria-label={sharedCopy.menu}
          className={cn(
            "hidden size-11 px-0 phone:inline-flex phone-upright:inline-flex",
            className
          )}
        >
          <span className="sr-only">{sharedCopy.menu}</span>
        </ActionButton>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <PatternFrame
          className="min-h-full rounded-none border-0"
          bodyClassName="flex flex-col gap-4 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-2xl">{sharedCopy.menu}</DialogTitle>
            <DialogClose asChild>
              <ActionButton
                tone="quiet"
                size="small"
                icon="back"
                aria-label={sharedCopy.closeMenu}
                className="aspect-square px-2"
              >
                <span className="sr-only">{sharedCopy.closeMenu}</span>
              </ActionButton>
            </DialogClose>
          </div>
          <ScreenControls />
          <ActionButton
            tone="quiet"
            size="small"
            icon="target"
            aria-label={sharedCopy.gameTips}
            className="self-start"
            onClick={() => {
              setOpen(false);
              showTips();
            }}
          >
            {sharedCopy.gameTips}
          </ActionButton>
          <LearnLinks className="justify-start" />
        </PatternFrame>
      </DialogContent>
    </Dialog>
  );
}
