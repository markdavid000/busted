"use client";

import { RoundedBox } from "@react-three/drei";
import type { ThemeColors } from "@/hooks/use-theme-colors";
import { CORNERS, CORNER_COLORS, type Corner } from "../../../lib/seat-layout";
import { SEAT_TOKEN } from "./seat-token";

const CORNER_SPOTS: Record<Corner, { x: number; z: number }> = {
  "near-left": { x: -2.35, z: 2.35 },
  "far-left": { x: -2.35, z: -2.35 },
  "far-right": { x: 2.35, z: -2.35 },
  "near-right": { x: 2.35, z: 2.35 },
};

interface BoardProps {
  colors: ThemeColors;
}

export function Board({ colors }: BoardProps) {
  return (
    <group>
      <RoundedBox args={[7.6, 0.5, 7.6]} radius={0.14} position={[0, -0.27, 0]}>
        <meshStandardMaterial color={colors["--board-edge"]} roughness={0.55} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[6.8, 6.8]} />
        <meshStandardMaterial color={colors["--board"]} roughness={0.6} />
      </mesh>
      {[
        [0, 3.55, 7.6, 0.5],
        [0, -3.55, 7.6, 0.5],
        [3.55, 0, 0.5, 7.6],
        [-3.55, 0, 0.5, 7.6],
      ].map(([x, z, width, depth]) => (
        <RoundedBox
          key={`${x}:${z}`}
          args={[width, 0.35, depth]}
          radius={0.1}
          position={[x, 0.17, z]}
        >
          <meshStandardMaterial color={colors["--board-edge"]} roughness={0.5} />
        </RoundedBox>
      ))}
      {CORNERS.map((corner) => (
        <mesh
          key={corner}
          rotation-x={-Math.PI / 2}
          position={[CORNER_SPOTS[corner].x, 0.004, CORNER_SPOTS[corner].z]}
        >
          <planeGeometry args={[1.7, 1.7]} />
          <meshStandardMaterial color={colors[SEAT_TOKEN[CORNER_COLORS[corner]]]} roughness={0.7} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]}>
        <ringGeometry args={[0.85, 1.05, 48]} />
        <meshStandardMaterial color={colors["--pattern-accent"]} roughness={0.6} />
      </mesh>
    </group>
  );
}
