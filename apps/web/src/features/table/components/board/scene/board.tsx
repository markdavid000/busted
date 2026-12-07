"use client";

import { RoundedBox } from "@react-three/drei";
import type { ThemeColors } from "@/hooks/use-theme-colors";
import type { SeatColor } from "../../../lib/seat-layout";
import { SEAT_TOKEN } from "./seat-token";

const CORNERS: { color: SeatColor; x: number; z: number }[] = [
  { color: "red", x: -2.35, z: 2.35 },
  { color: "green", x: -2.35, z: -2.35 },
  { color: "yellow", x: 2.35, z: -2.35 },
  { color: "blue", x: 2.35, z: 2.35 },
];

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
      {CORNERS.map(({ color, x, z }) => (
        <mesh key={color} rotation-x={-Math.PI / 2} position={[x, 0.004, z]}>
          <planeGeometry args={[1.7, 1.7]} />
          <meshStandardMaterial color={colors[SEAT_TOKEN[color]]} roughness={0.7} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]}>
        <ringGeometry args={[0.85, 1.05, 48]} />
        <meshStandardMaterial color={colors["--pattern-accent"]} roughness={0.6} />
      </mesh>
    </group>
  );
}
