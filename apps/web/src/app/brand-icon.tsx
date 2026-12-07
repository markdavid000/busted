import { ImageResponse } from "next/og";
import { brandColours, FIVE_PIPS } from "@/config/brand";

interface BrandIconSize {
  width: number;
  height: number;
}

interface BrandIconShape {
  radius: number;
  pip: number;
}

export function renderBrandIcon(size: BrandIconSize, { radius, pip }: BrandIconShape) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: brandColours.die,
        borderRadius: radius,
      }}
    >
      {FIVE_PIPS.map(([left, top]) => (
        <div
          key={`${left}-${top}`}
          style={{
            position: "absolute",
            left: `${left}%`,
            top: `${top}%`,
            width: pip,
            height: pip,
            marginLeft: -pip / 2,
            marginTop: -pip / 2,
            borderRadius: pip / 2,
            background: brandColours.pip,
          }}
        />
      ))}
    </div>,
    size
  );
}
