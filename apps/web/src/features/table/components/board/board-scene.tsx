"use client";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect } from "react";
import { PHONE_GAME_QUERY, PHONE_UPRIGHT_QUERY } from "@/config/phone";
import { useCalmMotion } from "@/hooks/use-calm-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ThemeColors } from "@/hooks/use-theme-colors";
import type { ThrowState } from "../../hooks/use-dice-throw";
import { cupMotion } from "../../lib/cup-motion";
import type { RevealedSeat } from "../../lib/reveal";
import type { SeatPlacement } from "../../lib/seat-layout";
import { Board } from "./scene/board";
import { diceMaterials } from "./scene/dice-materials";
import { Pot } from "./scene/pot";
import { RevealedRow } from "./scene/revealed-row";
import { Seat } from "./scene/seat";
import { ThrownDice } from "./scene/thrown-dice";

const DESK_DPR: [number, number] = [1, 1.5];
const PHONE_DPR: [number, number] = [1, 3];

interface BoardSceneProps {
  colors: ThemeColors;
  seats: SeatPlacement[];
  throwState: ThrowState;
  chipsEach: number;
  revealed: boolean;
  revealedDice?: readonly (RevealedSeat | null)[] | null;
  ownSeat?: number | null;
  othersShaking?: boolean;
  paused?: boolean;
  label: string;
}

export function BoardScene({
  colors,
  seats,
  throwState,
  chipsEach,
  revealed,
  revealedDice = null,
  ownSeat = 0,
  othersShaking = false,
  paused = false,
  label,
}: BoardSceneProps) {
  const calm = useCalmMotion();
  const sideways = useMediaQuery(PHONE_GAME_QUERY);
  const upright = useMediaQuery(PHONE_UPRIGHT_QUERY);
  const sharpness: [number, number] = sideways || upright ? PHONE_DPR : DESK_DPR;
  const materials = diceMaterials(colors);
  const glowing = diceMaterials(colors, true);
  useEffect(
    () => () =>
      [...materials, ...glowing].forEach((material) => {
        material.map?.dispose();
        material.dispose();
      }),
    [materials, glowing]
  );
  return (
    <div
      role="img"
      aria-label={label}
      className="aspect-square w-full cursor-grab active:cursor-grabbing"
    >
      <Canvas
        dpr={sharpness}
        frameloop={paused ? "never" : "demand"}
        camera={{ position: [0, 10.4, 8.2], fov: 38 }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0.35)}
      >
        <hemisphereLight args={[colors["--cowrie"], colors["--board-edge"], 0.9]} />
        <directionalLight position={[3, 8, 5]} intensity={1.6} />
        <pointLight
          position={[0, 3, 0]}
          intensity={6}
          distance={9}
          color={colors["--pattern-accent"]}
        />
        <Board colors={colors} />
        <Pot colors={colors} seats={seats} chipsEach={chipsEach} />
        {seats.map((seat, index) => {
          const motion = cupMotion({
            index,
            ownSeat,
            throwKind: throwState.kind,
            revealed,
            othersShaking,
            calm,
          });
          return (
            <Seat
              key={seat.side}
              seat={seat}
              colors={colors}
              shaking={motion.shaking}
              lifted={motion.lifted}
              calm={calm}
            />
          );
        })}
        {revealedDice?.map((row, index) => {
          const seat = seats[index];
          return row && seat ? (
            <RevealedRow
              key={seat.side}
              seat={seat}
              revealed={row}
              plain={materials}
              glowing={glowing}
            />
          ) : null;
        })}
        {throwState.kind === "rolling" && !revealedDice && (
          <ThrownDice
            result={throwState.result}
            startedAt={throwState.startedAt}
            materials={materials}
            calm={calm}
          />
        )}
        <OrbitControls
          makeDefault
          target={[0, 0, 0.35]}
          enableDamping
          dampingFactor={0.08}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2.25}
          rotateSpeed={0.7}
        />
        <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={8} blur={2.2} far={2.5} />
      </Canvas>
    </div>
  );
}
