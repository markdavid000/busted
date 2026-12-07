import { brandColours, FIVE_PIPS } from "@/config/brand";

type Pips = readonly (readonly [number, number])[];

const THREE_PIPS: Pips = [
  [26, 26],
  [50, 50],
  [74, 74],
];
const ONE_PIP: Pips = [[50, 50]];

const FACES: readonly {
  id: string;
  matrix: string;
  from: string;
  to: string;
  pip: string;
  pips: Pips;
}[] = [
  {
    id: "top",
    matrix: "matrix(2.5441 0.6466 -1.5898 1.0348 -47.7 -221.1)",
    from: "#f58a7c",
    to: brandColours.dieLight,
    pip: brandColours.pip,
    pips: THREE_PIPS,
  },
  {
    id: "side",
    matrix: "matrix(1.5898 -1.0348 0 2.7406 47.7 -53)",
    from: brandColours.dieShade,
    to: "#8f2623",
    pip: brandColours.pipShade,
    pips: ONE_PIP,
  },
  {
    id: "front",
    matrix: "matrix(2.5441 0.6466 0 2.7406 -206.7 -117.6)",
    from: "#e4544c",
    to: brandColours.die,
    pip: brandColours.pip,
    pips: FIVE_PIPS,
  },
];

const OUTLINE = "-47.7,-221.1 206.7,-156.4 206.7,117.6 47.7,221.1 -206.7,156.5 -206.7,-117.6";

export function BrandCube({ width }: { width: number }) {
  return (
    <svg width={width} height={width * 1.125} viewBox="-240 -250 480 540">
      <defs>
        <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        {FACES.map(({ id, from, to }) => (
          <linearGradient key={id} id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="0" cy="238" rx="200" ry="24" fill="#000" opacity="0.5" filter="url(#blur)" />
      <polygon
        points={OUTLINE}
        fill={brandColours.dieEdge}
        stroke={brandColours.dieEdge}
        strokeWidth="10"
        strokeLinejoin="round"
      />
      {FACES.map(({ id, matrix, pip, pips }) => (
        <g key={id} transform={matrix}>
          <rect x="2.5" y="2.5" width="95" height="95" rx="11" fill={`url(#${id}-fill)`} />
          {pips.map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle
                cx={cx + 0.6}
                cy={cy + 0.9}
                r="10"
                fill={brandColours.dieEdge}
                opacity="0.6"
              />
              <circle cx={cx} cy={cy} r="9.2" fill={pip} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
