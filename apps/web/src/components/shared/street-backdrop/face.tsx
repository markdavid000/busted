import { LINE, type Skin } from "./street-geometry";

interface FaceProps {
  x: number;
  y: number;
  skin: Skin;
  beard?: boolean;
}

export function Face({ x, y, skin, beard }: FaceProps) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={`var(${skin})`} {...LINE} />
      {beard ? (
        <path
          d={`M${x - 9} ${y + 3} Q${x} ${y + 20} ${x + 9} ${y + 3} Z`}
          fill="var(--cowrie)"
          {...LINE}
          strokeWidth={1.5}
        />
      ) : null}
      <circle cx={x - 4} cy={y - 1} r={1.5} fill="var(--outline)" />
      <circle cx={x + 4} cy={y - 1} r={1.5} fill="var(--outline)" />
      {beard ? null : (
        <path
          d={`M${x - 4} ${y + 4} Q${x} ${y + 7} ${x + 4} ${y + 4}`}
          fill="none"
          stroke="var(--outline)"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
