"use client";

import { useRef } from "react";
import { type Mesh, type MeshStandardMaterial, Quaternion } from "three";
import { DIE_SIZE, type Throw } from "@/lib/dice-geometry";
import { useFramesWhileMoving } from "../../../hooks/use-frames-while-moving";
import { rollFrame } from "../../../lib/roll-frame";

interface ThrownDiceProps {
  result: Throw;
  startedAt: number;
  materials: MeshStandardMaterial[];
  calm: boolean;
}

export function ThrownDice({ result, startedAt, materials, calm }: ThrownDiceProps) {
  const meshes = useRef<(Mesh | null)[]>([]);
  const turned = new Quaternion();
  const turn = new Quaternion();
  useFramesWhileMoving(() => {
    const elapsed = performance.now() - startedAt;
    let rolling = false;
    result.dice.forEach((die, index) => {
      const mesh = meshes.current[index];
      if (!mesh) return;
      const { index: step, done } = rollFrame(elapsed, die.frames.length, calm);
      if (!done) rolling = true;
      const frame = die.frames[step];
      mesh.position.set(...frame.position);
      turned.set(...frame.rotation);
      turn.set(...die.faceTurn);
      mesh.quaternion.copy(turned.multiply(turn));
    });
    return rolling;
  }, `${startedAt}:${calm}`);
  return (
    <>
      {result.dice.map((die, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            meshes.current[index] = mesh;
          }}
          castShadow
          material={materials}
          position={die.frames[0].position}
        >
          <boxGeometry args={[DIE_SIZE, DIE_SIZE, DIE_SIZE]} />
        </mesh>
      ))}
    </>
  );
}
