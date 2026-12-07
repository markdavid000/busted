import { Face } from "./face";
import { Hat } from "./hat";
import { GROUND, LINE } from "./street-geometry";

interface TraderProps {
  x: number;
}

export function Trader({ x }: TraderProps) {
  const b = GROUND;
  return (
    <g>
      <path
        d={`M${x - 26} ${b} Q${x} ${b - 40} ${x + 26} ${b} Z`}
        fill="var(--seat-blue)"
        {...LINE}
      />
      <path
        d={`M${x - 15} ${b - 22} L${x + 15} ${b - 22} L${x + 11} ${b - 58} Q${x} ${b - 62} ${x - 11} ${b - 58} Z`}
        fill="var(--seat-blue)"
        {...LINE}
      />
      <ellipse
        cx={x + 36}
        cy={b - 22}
        rx={22}
        ry={6}
        fill="var(--board)"
        {...LINE}
        strokeWidth={2}
      />
      {[-12, -3, 6, -8, 2].map((offset, index) => (
        <circle
          key={index}
          cx={x + 36 + offset}
          cy={b - 28 - (index > 2 ? 6 : 0)}
          r={5}
          fill="var(--seat-yellow)"
          {...LINE}
          strokeWidth={1.2}
        />
      ))}
      <path
        d={`M${x + 10} ${b - 50} L${x + 24} ${b - 26}`}
        stroke="var(--seat-blue)"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Face x={x} y={b - 72} skin="--skin-mid" />
      <Hat x={x} y={b - 72} kind="gele" colour="--seat-yellow" />
    </g>
  );
}
