import { HOUSES, WINDOW_WIDTH, windowsOf } from "./houses";
import { GROUND } from "./street-geometry";

export function NightWindows() {
  return (
    <g className="hidden dark:inline">
      {HOUSES.flatMap(({ x, width, height }) =>
        windowsOf(x, width).map((left) => (
          <rect
            key={`${x}-${left}`}
            x={left}
            y={GROUND - height + 26}
            width={WINDOW_WIDTH}
            height={28}
            rx={2}
            fill="var(--glass)"
            opacity={0.85}
          />
        ))
      )}
    </g>
  );
}
