import { Face } from "./face";
import { Hat } from "./hat";
import { GROUND, type Headwear, LINE, type Skin } from "./street-geometry";

interface StandingProps {
  x: number;
  skin: Skin;
  outfit: string;
  headwear: Headwear;
  hatColour?: string;
  dress?: boolean;
  scale?: number;
  className?: string;
}

export function Standing({
  x,
  skin,
  outfit,
  headwear,
  hatColour = outfit,
  dress,
  scale = 1,
  className,
}: StandingProps) {
  const b = GROUND;
  return (
    <g
      transform={`translate(${x} ${b}) scale(${scale}) translate(${-x} ${-b})`}
      className={className}
    >
      {dress ? (
        <path
          d={`M${x - 15} ${b - 70} L${x + 15} ${b - 70} L${x + 22} ${b - 4} L${x - 22} ${b - 4} Z`}
          fill={`var(${outfit})`}
          {...LINE}
        />
      ) : (
        <g>
          <rect x={x - 10} y={b - 34} width={8} height={32} rx={3} fill="var(--outline)" />
          <rect x={x + 2} y={b - 34} width={8} height={32} rx={3} fill="var(--outline)" />
          <path
            d={`M${x - 17} ${b - 30} L${x + 17} ${b - 30} L${x + 13} ${b - 72} Q${x} ${b - 77} ${x - 13} ${b - 72} Z`}
            fill={`var(${outfit})`}
            {...LINE}
          />
        </g>
      )}
      <ellipse cx={x - 7} cy={b - 1} rx={7} ry={3} fill="var(--outline)" />
      <ellipse cx={x + 7} cy={b - 1} rx={7} ry={3} fill="var(--outline)" />
      <rect
        x={x - 22}
        y={b - 70}
        width={8}
        height={32}
        rx={4}
        fill={`var(${outfit})`}
        {...LINE}
        strokeWidth={2}
      />
      <rect
        x={x + 14}
        y={b - 70}
        width={8}
        height={32}
        rx={4}
        fill={`var(${outfit})`}
        {...LINE}
        strokeWidth={2}
      />
      <circle cx={x - 18} cy={b - 36} r={4} fill={`var(${skin})`} />
      <circle cx={x + 18} cy={b - 36} r={4} fill={`var(${skin})`} />
      <Face x={x} y={b - 86} skin={skin} />
      <Hat x={x} y={b - 86} kind={headwear} colour={hatColour} />
    </g>
  );
}
