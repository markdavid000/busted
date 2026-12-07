import { GROUND, LINE } from "./street-geometry";

interface AyoTableProps {
  x: number;
}

export function AyoTable({ x }: AyoTableProps) {
  const b = GROUND;
  return (
    <g>
      <rect
        x={x - 34}
        y={b - 46}
        width={68}
        height={8}
        rx={2}
        fill="var(--board)"
        {...LINE}
        strokeWidth={2}
      />
      <rect x={x - 28} y={b - 38} width={6} height={38} fill="var(--board-edge)" />
      <rect x={x + 22} y={b - 38} width={6} height={38} fill="var(--board-edge)" />
      <rect
        x={x - 30}
        y={b - 58}
        width={60}
        height={13}
        rx={6}
        fill="var(--board-edge)"
        {...LINE}
        strokeWidth={2}
      />
      {[0, 1, 2, 3, 4, 5].map((pit) => (
        <g key={pit}>
          <circle
            cx={x - 24 + pit * 9.6}
            cy={b - 54.5}
            r={3}
            fill="var(--outline)"
            opacity={0.55}
          />
          <circle
            cx={x - 24 + pit * 9.6}
            cy={b - 48.5}
            r={3}
            fill="var(--outline)"
            opacity={0.55}
          />
          {pit % 2 === 0 ? (
            <circle cx={x - 23 + pit * 9.6} cy={b - 55} r={1.3} fill="var(--cowrie)" />
          ) : null}
        </g>
      ))}
    </g>
  );
}
