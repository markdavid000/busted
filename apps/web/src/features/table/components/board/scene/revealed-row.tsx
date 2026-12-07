"use client";

import type { MeshStandardMaterial } from "three";
import { DIE_SIZE, faceUpRotation } from "@/lib/dice-geometry";
import type { RevealedSeat } from "../../../lib/reveal";
import { revealedRowCentre } from "../../../lib/revealed-row";
import type { SeatPlacement } from "../../../lib/seat-layout";

const ROW_SPACING = DIE_SIZE * 1.25;

interface RevealedRowProps {
  seat: SeatPlacement;
  revealed: RevealedSeat;
  plain: MeshStandardMaterial[];
  glowing: MeshStandardMaterial[];
}

export function RevealedRow({ seat, revealed, plain, glowing }: RevealedRowProps) {
  const first = -((revealed.faces.length - 1) * ROW_SPACING) / 2;
  return (
    <group position={revealedRowCentre(seat)} rotation-y={seat.facing}>
      {revealed.faces.map((face, index) => (
        <mesh
          key={index}
          castShadow
          material={revealed.counting[index] ? glowing : plain}
          position={[first + index * ROW_SPACING, DIE_SIZE / 2, 0]}
          quaternion={faceUpRotation(face)}
        >
          <boxGeometry args={[DIE_SIZE, DIE_SIZE, DIE_SIZE]} />
        </mesh>
      ))}
    </group>
  );
}
