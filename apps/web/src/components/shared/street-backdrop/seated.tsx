import { Face } from "./face";
import { Hat } from "./hat";
import { GROUND, LINE, type Skin } from "./street-geometry";

interface SeatedProps {
  x: number;
  facing: 1 | -1;
  skin: Skin;
  outfit: string;
  hat: string;
  moving?: boolean;
}

export function Seated({ x, facing, skin, outfit, hat, moving }: SeatedProps) {
  const b = GROUND;
  const knee = x + facing * 22;
  return (
    <g>
      <rect
        x={x - 14}
        y={b - 26}
        width={28}
        height={8}
        rx={2}
        fill="var(--board)"
        {...LINE}
        strokeWidth={2}
      />
      <rect x={x - 11} y={b - 18} width={5} height={18} fill="var(--board-edge)" />
      <rect x={x + 6} y={b - 18} width={5} height={18} fill="var(--board-edge)" />
      <path
        d={`M${x} ${b - 30} L${knee} ${b - 30}`}
        stroke="var(--outline)"
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d={`M${knee} ${b - 30} L${knee} ${b - 3}`}
        stroke="var(--outline)"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <ellipse cx={knee + facing * 4} cy={b - 1} rx={7} ry={3} fill="var(--outline)" />
      <path
        d={`M${x - 16} ${b - 26} L${x + 16} ${b - 26} L${x + 12} ${b - 66} Q${x} ${b - 71} ${x - 12} ${b - 66} Z`}
        fill={`var(${outfit})`}
        {...LINE}
      />
      <g className={moving ? "animate-street-move calm:animate-none" : undefined}>
        <path
          d={`M${x + facing * 8} ${b - 62} L${x + facing * 30} ${b - 44}`}
          stroke={`var(${outfit})`}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <circle cx={x + facing * 32} cy={b - 42} r={4} fill={`var(${skin})`} />
      </g>
      <Face x={x} y={b - 80} skin={skin} beard />
      <Hat x={x} y={b - 80} kind="fila" colour={hat} />
    </g>
  );
}
