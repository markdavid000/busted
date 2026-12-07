import { cva } from "class-variance-authority";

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
