import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { Face } from "@busted/game";

const PIPS: Record<Face, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const dieVariants = cva(
  [
    "relative inline-block aspect-square shrink-0 rounded-[22%]",
    "shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.15),0_3px_0_0_var(--edge)]",
  ],
  {
    variants: {
      tone: {
        cowrie: "bg-cowrie [--edge:var(--color-tile-edge)]",
        brand: "bg-brand-die [--edge:var(--color-brand-die-edge)]",
      },
    },
    defaultVariants: { tone: "cowrie" },
  }
);

const pipVariants = cva("shadow-[inset_0_1px_1px_rgb(0_0_0/0.5)]", {
  variants: {
    tone: {
      cowrie: "bg-board",
      brand: "bg-brand-pip",
    },
  },
  defaultVariants: { tone: "cowrie" },
});

type DieFaceProps = VariantProps<typeof dieVariants> & { face: Face; className?: string };

export function DieFace({ face, tone, className }: DieFaceProps) {
  return (
    <span aria-hidden className={cn(dieVariants({ tone }), className)}>
      <span className="absolute inset-0 grid grid-cols-3 grid-rows-[repeat(3,minmax(0,1fr))] place-items-center p-[14%]">
        {Array.from({ length: 9 }, (_, cell) => (
          <span
            key={cell}
            className={cn(
              "aspect-square w-[70%] rounded-full",
              PIPS[face].includes(cell) && pipVariants({ tone })
            )}
          />
        ))}
      </span>
    </span>
  );
}
