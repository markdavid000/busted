import { type Headwear, LINE } from "./street-geometry";

interface HatProps {
  x: number;
  y: number;
  kind: Headwear;
  colour: string;
}

export function Hat({ x, y, kind, colour }: HatProps) {
  if (kind === "fila") {
    return (
      <path
        d={`M${x - 11} ${y - 5} Q${x - 13} ${y - 21} ${x + 3} ${y - 20} Q${x + 15} ${y - 17} ${x + 11} ${y - 5} Z`}
        fill={`var(${colour})`}
        {...LINE}
        strokeWidth={2}
      />
    );
  }
  if (kind === "gele") {
    return (
      <g>
        <path
          d={`M${x - 15} ${y - 3} Q${x - 22} ${y - 26} ${x - 2} ${y - 25} Q${x + 20} ${y - 30} ${x + 17} ${y - 5} Q${x + 2} ${y - 11} ${x - 15} ${y - 3} Z`}
          fill={`var(${colour})`}
          {...LINE}
          strokeWidth={2}
        />
        <path
          d={`M${x - 10} ${y - 16} Q${x} ${y - 22} ${x + 12} ${y - 15}`}
          fill="none"
          stroke="var(--outline)"
          strokeWidth={1.5}
          opacity={0.5}
        />
      </g>
    );
  }
  if (kind === "cap") {
    return (
      <g>
        <path
          d={`M${x - 11} ${y - 4} Q${x} ${y - 20} ${x + 11} ${y - 4} Z`}
          fill={`var(${colour})`}
          {...LINE}
          strokeWidth={2}
        />
        <path
          d={`M${x + 4} ${y - 5} L${x + 19} ${y - 3}`}
          stroke={`var(${colour})`}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <path
      d={`M${x - 11} ${y - 2} Q${x} ${y - 16} ${x + 11} ${y - 2} Q${x} ${y - 8} ${x - 11} ${y - 2} Z`}
      fill="var(--outline)"
    />
  );
}
