import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brandColours } from "@/config/brand";
import { siteConfig } from "@/config/site";
import { landingCopy } from "@/features/landing";
import { BrandCube } from "./brand-cube";

export const alt = `${siteConfig.name}: ${landingCopy.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [irishGrover, nunitoBold] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/IrishGrover-Regular.ttf")),
  readFile(join(process.cwd(), "assets/fonts/Nunito-Bold.ttf")),
]);

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: brandColours.night,
        backgroundImage: `radial-gradient(circle at 76% 52%, ${brandColours.die}66 0%, ${brandColours.night}00 46%)`,
        color: brandColours.pip,
      }}
    >
      <div style={{ height: 24, background: brandColours.ochre, display: "flex" }} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          gap: 48,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div
            style={{
              fontFamily: "Irish Grover",
              fontSize: 176,
              lineHeight: 1,
              textShadow: `0 10px 0 ${brandColours.die}`,
            }}
          >
            {siteConfig.name}
          </div>
          <div
            style={{
              fontFamily: "Nunito",
              fontWeight: 700,
              fontSize: 46,
              lineHeight: 1.3,
              maxWidth: 560,
            }}
          >
            {landingCopy.tagline}
          </div>
        </div>
        <BrandCube width={380} />
      </div>
      <div style={{ height: 24, background: brandColours.ochre, display: "flex" }} />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Irish Grover", data: irishGrover, style: "normal", weight: 400 },
        { name: "Nunito", data: nunitoBold, style: "normal", weight: 700 },
      ],
    }
  );
}
