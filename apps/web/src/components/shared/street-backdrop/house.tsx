import { WINDOW_WIDTH, windowsOf } from "./houses";
import { GROUND, LINE } from "./street-geometry";

interface HouseProps {
  x: number;
  width: number;
  height: number;
  wall: string;
  roof?: string;
  door?: string;
}

export function House({
  x,
  width,
  height,
  wall,
  roof = "--zinc",
  door = "--seat-red",
}: HouseProps) {
  const top = GROUND - height;
  const windows = windowsOf(x, width);
  return (
    <g>
      <rect x={x} y={top} width={width} height={height} rx={3} fill={`var(${wall})`} {...LINE} />
      <path
        d={`M${x - 14} ${top + 6} L${x + width + 14} ${top + 6} L${x + width - 4} ${top - 24} L${x + 4} ${top - 24} Z`}
        fill={`var(${roof})`}
        {...LINE}
      />
      {Array.from({ length: Math.floor((width + 20) / 14) }, (_, index) => (
        <line
          key={index}
          x1={x - 6 + index * 14}
          y1={top + 4}
          x2={x + 2 + index * 14}
          y2={top - 22}
          stroke="var(--zinc-edge)"
          strokeWidth={1.5}
          opacity={0.6}
        />
      ))}
      {windows.map((left) => (
        <g key={left}>
          <rect
            x={left}
            y={top + 26}
            width={WINDOW_WIDTH}
            height={28}
            rx={2}
            fill="var(--glass)"
            {...LINE}
            strokeWidth={2}
          />
          <line
            x1={left + WINDOW_WIDTH / 2}
            y1={top + 26}
            x2={left + WINDOW_WIDTH / 2}
            y2={top + 54}
            stroke="var(--outline)"
            strokeWidth={2}
          />
          <rect
            x={left - 8}
            y={top + 26}
            width={8}
            height={28}
            fill={`var(${door})`}
            {...LINE}
            strokeWidth={1.5}
          />
          <rect
            x={left + WINDOW_WIDTH}
            y={top + 26}
            width={8}
            height={28}
            fill={`var(${door})`}
            {...LINE}
            strokeWidth={1.5}
          />
        </g>
      ))}
      <rect
        x={x + width / 2 - 17}
        y={GROUND - 58}
        width={34}
        height={58}
        rx={2}
        fill={`var(${door})`}
        {...LINE}
      />
      <circle cx={x + width / 2 + 9} cy={GROUND - 28} r={2.5} fill="var(--pattern-accent)" />
      <rect
        x={x + width / 2 - 26}
        y={GROUND - 4}
        width={52}
        height={6}
        rx={2}
        fill="var(--zinc-edge)"
      />
    </g>
  );
}
