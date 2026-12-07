"use client";

import { useEffect, useRef } from "react";
import { DoubleSide, type Group, Vector2 } from "three";
import type { ThemeColors } from "@/hooks/use-theme-colors";
import { useFramesWhileMoving } from "../../../hooks/use-frames-while-moving";
import { calabashTexture } from "../../../lib/calabash-texture";
import { cupStep } from "../../../lib/cup-motion";
import { liftedCupPosition } from "../../../lib/lifted-cup";
import type { SeatPlacement } from "../../../lib/seat-layout";
import { SEAT_TOKEN } from "./seat-token";

const CALABASH_PROFILE = [
  [0.0, 0.78],
  [0.16, 0.77],
  [0.34, 0.72],
  [0.5, 0.62],
  [0.62, 0.48],
  [0.69, 0.32],
  [0.7, 0.16],
  [0.66, 0.04],
  [0.6, 0.0],
  [0.57, 0.02],
].map(([x, y]) => new Vector2(x, y));

interface SeatProps {
  seat: SeatPlacement;
  colors: ThemeColors;
  shaking: boolean;
  lifted: boolean;
  calm: boolean;
}

export function Seat({ seat, colors, shaking, lifted, calm }: SeatProps) {
  const cup = useRef<Group>(null);
  const place = useRef<Group>(null);
  const [restX, , restZ] = seat.cup;
  const [liftX, , liftZ] = liftedCupPosition(seat);
  const texture = calabashTexture({
    gourd: colors["--pattern-accent"],
    burnt: colors["--board-edge"],
  });
  useEffect(() => () => texture.dispose(), [texture]);
  useFramesWhileMoving((state, delta) => {
    const group = cup.current;
    const spot = place.current;
    if (!group || !spot) return false;
    const step = cupStep({
      at: { x: spot.position.x, y: group.position.y, z: spot.position.z },
      rest: { x: restX, z: restZ },
      lift: { x: liftX, z: liftZ },
      shaking,
      lifted,
      calm,
      time: state.clock.elapsedTime,
      delta,
    });
    spot.position.x = step.at.x;
    spot.position.z = step.at.z;
    group.rotation.z = step.tiltZ;
    group.rotation.x = step.tiltX;
    group.position.y = step.at.y;
    return step.moving;
  }, `${shaking}:${lifted}:${calm}:${restX}:${restZ}`);
  return (
    <group ref={place} position={[restX, 0, restZ]} rotation-y={seat.facing}>
      <group ref={cup}>
        <mesh castShadow>
          <latheGeometry args={[CALABASH_PROFILE, 48]} />
          <meshStandardMaterial map={texture} roughness={0.85} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.66, 0.025, 8, 48]} />
          <meshStandardMaterial color={colors[SEAT_TOKEN[seat.color]]} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
