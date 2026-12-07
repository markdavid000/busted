import { cn } from "cn";
import { AyoTable } from "./ayo-table";
import { House } from "./house";
import { HOUSES } from "./houses";
import { NightWindows } from "./night-windows";
import { Palm } from "./palm";
import { Seated } from "./seated";
import { Standing } from "./standing";
import { GROUND } from "./street-geometry";
import { Trader } from "./trader";

const SHADOW_ID = "busted-street-shadow";
const WIDTH = 1600;

interface StreetBackdropProps {
  className?: string;
}

export function StreetBackdrop({ className }: StreetBackdropProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}
    >
      <svg
        viewBox={`0 -50 ${WIDTH} 310`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[clamp(10rem,30vh,18rem)] w-full translate-y-[20%]"
      >
        <defs>
          <filter id={SHADOW_ID} colorInterpolationFilters="sRGB">
            <feFlood result="tone" style={{ floodColor: "var(--street-shadow)" }} />
            <feComposite in="tone" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
        <g filter={`url(#${SHADOW_ID})`}>
          <rect
            x={0}
            y={GROUND - 2}
            width={WIDTH}
            height={14}
            fill="var(--board-edge)"
            opacity={0.35}
          />
          <House {...HOUSES[0]} />
          <Palm x={262} height={190} lean={-14} />
          <Standing
            x={300}
            skin="--skin-warm"
            outfit="--seat-green"
            headwear="gele"
            hatColour="--seat-red"
            dress
          />
          <Standing
            x={345}
            skin="--skin-deep"
            outfit="--pattern"
            headwear="cap"
            hatColour="--seat-red"
          />
          <House {...HOUSES[1]} />
          <Palm x={706} height={210} lean={16} />
          <Seated x={745} facing={1} skin="--skin-deep" outfit="--cowrie" hat="--seat-red" moving />
          <AyoTable x={800} />
          <Seated x={855} facing={-1} skin="--skin-mid" outfit="--seat-blue" hat="--pattern" />
          <Standing
            x={905}
            skin="--skin-warm"
            outfit="--seat-yellow"
            headwear="fila"
            hatColour="--seat-green"
          />
          <Standing
            x={960}
            skin="--skin-mid"
            outfit="--seat-red"
            headwear="hair"
            scale={0.68}
            className="animate-street-hop calm:animate-none"
          />
          <House {...HOUSES[2]} />
          <Palm x={1262} height={180} lean={-10} />
          <Trader x={1310} />
          <House {...HOUSES[3]} />
        </g>
        <NightWindows />
      </svg>
    </div>
  );
}
