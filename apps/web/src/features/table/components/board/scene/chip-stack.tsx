"use client";

import type { ThemeColors } from "@/hooks/use-theme-colors";
import type { SeatColor } from "../../../lib/seat-layout";
import { SEAT_TOKEN } from "./seat-token";

const CHIP_RADIUS = 0.24;
const CHIP_HEIGHT = 0.07;

interface ChipStackProps {
  colors: ThemeColors;
  color: SeatColor;
  count: number;
  offset: [number, number];
}

export function ChipStack({ colors, color, count, offset }: ChipStackProps) {
  return (
    <group position={[offset[0], 0, offset[1]]}>
      {Array.from({ length: count }, (_, index) => (
        <mesh
          key={index}
          castShadow
          position={[
            Math.sin(index * 1.7) * 0.015,
            CHIP_HEIGHT / 2 + index * CHIP_HEIGHT,
            Math.cos(index * 2.3) * 0.015,
          ]}
        >
          <cylinderGeometry args={[CHIP_RADIUS, CHIP_RADIUS, CHIP_HEIGHT * 0.94, 32]} />
          <meshStandardMaterial attach="material-0" color={colors["--cowrie"]} roughness={0.4} />
          <meshStandardMaterial
            attach="material-1"
            color={colors[SEAT_TOKEN[color]]}
            roughness={0.45}
          />
          <meshStandardMaterial
            attach="material-2"
            color={colors[SEAT_TOKEN[color]]}
            roughness={0.45}
          />
        </mesh>
      ))}
      <group position={[0, count * CHIP_HEIGHT + 0.045, 0]}>
        <mesh scale={[0.15, 0.06, 0.1]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={colors["--cowrie"]} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.05, 0]} scale={[0.11, 0.012, 0.015]}>
          <boxGeometry />
          <meshStandardMaterial color={colors["--board-edge"]} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
