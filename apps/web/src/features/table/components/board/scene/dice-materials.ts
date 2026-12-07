import { MeshStandardMaterial } from "three";
import type { ThemeColors } from "@/hooks/use-theme-colors";
import { BOX_FACE_ORDER } from "@/lib/dice-geometry";
import { dieFaceTexture } from "../../../lib/dice-textures";

const GLOW_INTENSITY = 0.55;

export function diceMaterials(colors: ThemeColors, glow = false) {
  return BOX_FACE_ORDER.map(
    (face) =>
      new MeshStandardMaterial({
        map: dieFaceTexture(face, {
          body: colors["--cowrie"],
          pip: colors["--board"],
          edge: colors["--board-edge"],
        }),
        roughness: 0.35,
        emissive: glow ? colors["--pattern-accent"] : "#000000",
        emissiveIntensity: glow ? GLOW_INTENSITY : 0,
      })
  );
}
