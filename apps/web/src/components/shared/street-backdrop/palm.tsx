import { GROUND, LINE } from "./street-geometry";

interface PalmProps {
  x: number;
  height: number;
  lean?: number;
}

export function Palm({ x, height, lean = 12 }: PalmProps) {
  const top = { x: x + lean, y: GROUND - height };
  const fronds = [-150, -115, -80, -45, -10, 25];
  return (
    <g>
      <path
        d={`M${x - 9} ${GROUND} Q${x - 2} ${GROUND - height / 2} ${top.x - 5} ${top.y} L${top.x + 5} ${top.y} Q${x + 10} ${GROUND - height / 2} ${x + 9} ${GROUND} Z`}
        fill="var(--board)"
        {...LINE}
      />
      {Array.from({ length: Math.floor(height / 16) }, (_, index) => {
        const t = (index + 1) / (Math.floor(height / 16) + 1);
        const cx = x + lean * t * t;
        const cy = GROUND - height * t;
        return (
          <path
            key={index}
            d={`M${cx - 7} ${cy} Q${cx} ${cy + 4} ${cx + 7} ${cy}`}
            fill="none"
            stroke="var(--board-edge)"
            strokeWidth={2}
          />
        );
      })}
      {fronds.map((angle) => (
        <g key={angle} transform={`rotate(${angle} ${top.x} ${top.y})`}>
          <path
            d={`M${top.x} ${top.y} q 34 -26 78 -4 q -40 -2 -78 4 z`}
            fill="var(--seat-green)"
            {...LINE}
            strokeWidth={2}
          />
          <path
            d={`M${top.x} ${top.y} q 36 -16 74 -3`}
            fill="none"
            stroke="var(--seat-green-edge)"
            strokeWidth={1.5}
          />
        </g>
      ))}
      <circle
        cx={top.x - 5}
        cy={top.y + 6}
        r={6}
        fill="var(--board-edge)"
        {...LINE}
        strokeWidth={1.5}
      />
      <circle
        cx={top.x + 6}
        cy={top.y + 7}
        r={6}
        fill="var(--board-edge)"
        {...LINE}
        strokeWidth={1.5}
      />
    </g>
  );
}
