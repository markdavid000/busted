import { cva } from "class-variance-authority";

export const screenFrameVariants = cva(
  "flex min-h-0 w-full flex-1 flex-col items-center justify-center"
);

export const seatSlotVariants = cva("", {
  variants: {
    side: {
      top: "col-start-2 row-start-1 justify-self-center",
      left: "col-start-1 row-start-2 justify-self-end",
      right: "col-start-3 row-start-2 justify-self-start",
      bottom: "col-start-2 row-start-3 justify-self-center",
    },
  },
});

export const phoneSeatSlotVariants = cva("", {
  variants: {
    side: {
      top: "phone:col-start-1 phone:row-start-1 phone:justify-self-start",
      left: "phone:col-start-1 phone:row-start-2 phone:justify-self-start",
      right: "phone:col-start-3 phone:row-start-1 phone:justify-self-start",
      bottom: "phone:col-start-3 phone:row-start-2 phone:justify-self-start",
    },
  },
});

export const badgeVariants = cva(
  "inline-flex h-12 items-center rounded-2xl border-2 phone:h-8 phone:rounded-xl",
  {
    variants: {
      tone: {
        wooden:
          "border-board-edge bg-board text-cowrie shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_4px_0_0_var(--color-board-edge),0_8px_14px_-6px_rgb(0_0_0/0.4)]",
        urgent:
          "border-[color-mix(in_oklab,var(--destructive)_65%,black)] bg-destructive text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_4px_0_0_color-mix(in_oklab,var(--destructive)_65%,black),0_8px_14px_-6px_rgb(0_0_0/0.4)]",
      },
    },
    defaultVariants: { tone: "wooden" },
  }
);

export const badgeLabelVariants = cva(
  "text-[0.6rem] font-bold tracking-wider uppercase opacity-80 phone:text-[0.5rem]"
);

export const historySlipVariants = cva(
  "rounded-xl bg-cowrie/10 px-3 py-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_2px_0_0_rgb(0_0_0/0.25)]"
);

export const resultToneVariants = cva("", {
  variants: {
    result: {
      won: "bg-seat-green text-seat-foreground",
      shared: "bg-seat-green text-seat-foreground",
      lost: "bg-seat-red text-seat-foreground",
      left: "bg-tile text-tile-foreground",
      stopped: "bg-tile text-tile-foreground",
      playing: "bg-seat-yellow text-seat-yellow-foreground",
      unknown: "bg-tile text-tile-foreground",
    },
  },
});

export const seatFillVariants = cva("", {
  variants: {
    color: {
      red: "border-seat-red-edge bg-seat-red",
      green: "border-seat-green-edge bg-seat-green",
      yellow: "border-seat-yellow-edge bg-seat-yellow",
      blue: "border-seat-blue-edge bg-seat-blue",
    },
  },
});
