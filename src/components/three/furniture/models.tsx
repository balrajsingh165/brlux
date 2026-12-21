"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { makeFabricBump, makeMarbleTexture, makeWoodTexture } from "../textures";

export type Weave = "leather" | "boucle" | "velvet";

/** Per-weave surface response. Colour comes from the finish itself. */
export const WEAVE = {
  leather: { roughness: 0.42, sheen: 0, clearcoat: 0.35, clearcoatRoughness: 0.4, bumpScale: 0.6 },
  boucle: { roughness: 0.95, sheen: 1, clearcoat: 0, clearcoatRoughness: 1, bumpScale: 3.2 },
  velvet: { roughness: 0.75, sheen: 1, clearcoat: 0, clearcoatRoughness: 1, bumpScale: 0.4 },
} as const;

/** Apply a weave to an existing material (used when the Atelier swaps finishes live). */
export function applyWeave(mat: THREE.MeshPhysicalMaterial, kind: Weave, color: string) {
  const w = WEAVE[kind];
  mat.bumpMap = makeFabricBump(kind);
  mat.bumpScale = w.bumpScale;
  mat.roughness = w.roughness;
  mat.sheen = w.sheen;
  mat.sheenColor.set(color).offsetHSL(0, 0, 0.15);
  mat.clearcoat = w.clearcoat;
  mat.clearcoatRoughness = w.clearcoatRoughness;
  mat.needsUpdate = true;
}

export function upholstery(kind: Weave, color: string) {
  const m = new THREE.MeshPhysicalMaterial({ color, sheenRoughness: 0.45 });
  applyWeave(m, kind, color);
  return m;
}

export function woodMaterial(color: string) {
  return new THREE.MeshPhysicalMaterial({ map: makeWoodTexture(), color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 });
}

export function brassMaterial() {
  return new THREE.MeshStandardMaterial({ color: "#c49a58", metalness: 1, roughness: 0.28 });
}

export function marbleMaterial() {
  return new THREE.MeshPhysicalMaterial({ map: makeMarbleTexture(), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
}

type SofaMats = { fabric: THREE.Material; accent: THREE.Material; wood: THREE.Material; metal: THREE.Material };

/** A 2.3 m two-seat sofa: brass legs, wood plinth and arm caps, scatter cushions. Origin at floor level. */
export function SofaModel({ fabric, accent, wood, metal }: SofaMats) {
  const r = 0.085;
  return (
    <group>
      {[-1.02, 1.02].flatMap((x) =>
        [-0.36, 0.36].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.07, z]} material={metal} castShadow>
            <cylinderGeometry args={[0.022, 0.013, 0.14, 12]} />
          </mesh>
        )),
      )}
      <RoundedBox args={[2.34, 0.08, 0.97]} radius={0.035} smoothness={3} position={[0, 0.18, 0]} material={wood} castShadow />
      <RoundedBox args={[2.26, 0.2, 0.93]} radius={0.07} smoothness={4} position={[0, 0.32, 0]} material={fabric} castShadow receiveShadow />
      {[-0.515, 0.515].map((x) => (
        <RoundedBox key={x} args={[1.0, 0.17, 0.76]} radius={r} smoothness={5} position={[x, 0.5, 0.07]} material={fabric} castShadow receiveShadow />
      ))}
      <RoundedBox args={[2.26, 0.5, 0.18]} radius={r} smoothness={4} position={[0, 0.66, -0.38]} material={fabric} castShadow />
      {[-0.515, 0.515].map((x) => (
        <RoundedBox key={x} args={[1.0, 0.44, 0.2]} radius={0.095} smoothness={5} position={[x, 0.78, -0.23]} rotation={[-0.14, 0, 0]} material={fabric} castShadow />
      ))}
      {[-1.04, 1.04].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <RoundedBox args={[0.2, 0.38, 0.93]} radius={r} smoothness={4} position={[0, 0.52, 0]} material={fabric} castShadow />
          <RoundedBox args={[0.23, 0.04, 0.66]} radius={0.018} smoothness={2} position={[0, 0.725, 0.09]} material={wood} castShadow />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <RoundedBox
          key={s}
          args={[0.42, 0.42, 0.11]}
          radius={0.05}
          smoothness={4}
          position={[s * 0.66, 0.78, -0.06]}
          rotation={[-0.25, s * -0.28, s * 0.06]}
          material={accent}
          castShadow
        />
      ))}
    </group>
  );
}

/**
 * A king bed with a wide headboard, an inset panel (marble or leather), a brass line,
 * and two nightstands. Origin at floor level, headboard toward -z.
 */
export function BedModel({ frame, panel, wood, metal }: { frame: THREE.Material; panel: THREE.Material; wood: THREE.Material; metal: THREE.Material }) {
  const linen = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#e9e2d6", roughness: 0.9, sheen: 0.6, sheenRoughness: 0.8 }), []);
  const throwMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#c9b9a3", roughness: 0.95, sheen: 1 }), []);
  return (
    <group>
      {/* base */}
      <RoundedBox args={[1.95, 0.34, 2.15]} radius={0.06} smoothness={3} position={[0, 0.2, 0]} material={frame} castShadow receiveShadow />
      <mesh position={[0, 0.02, 0]} material={wood}>
        <boxGeometry args={[1.85, 0.04, 2.05]} />
      </mesh>
      {/* mattress, duvet, pillows */}
      <RoundedBox args={[1.82, 0.22, 2.0]} radius={0.06} smoothness={3} position={[0, 0.48, 0.02]} material={linen} />
      <RoundedBox args={[1.9, 0.07, 1.45]} radius={0.03} smoothness={3} position={[0, 0.62, 0.32]} material={throwMat} />
      {[-0.45, 0.45].map((x) => (
        <RoundedBox key={x} args={[0.72, 0.16, 0.42]} radius={0.07} smoothness={4} position={[x, 0.67, -0.72]} rotation={[-0.35, 0, 0]} material={linen} />
      ))}
      {/* headboard with inset panel and brass line */}
      <RoundedBox args={[2.9, 1.25, 0.14]} radius={0.05} smoothness={3} position={[0, 0.82, -1.12]} material={frame} castShadow />
      <mesh position={[-0.55, 1.0, -1.045]} material={panel}>
        <boxGeometry args={[1.5, 0.62, 0.02]} />
      </mesh>
      <mesh position={[0, 0.62, -1.04]} material={metal}>
        <boxGeometry args={[2.7, 0.018, 0.02]} />
      </mesh>
      {/* nightstands */}
      {[-1.25, 1.25].map((x) => (
        <group key={x} position={[x, 0, -0.85]}>
          <RoundedBox args={[0.5, 0.42, 0.42]} radius={0.02} smoothness={2} position={[0, 0.27, 0]} material={wood} castShadow />
          <mesh position={[0, 0.49, 0]} material={panel}>
            <boxGeometry args={[0.52, 0.025, 0.44]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={metal}>
            <cylinderGeometry args={[0.16, 0.18, 0.06, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Round stone coffee table on a brass drum. */
export function CoffeeTableModel({ top, metal }: { top: THREE.Material; metal: THREE.Material }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.36, 32]} />
      </mesh>
      <mesh position={[0, 0.4, 0]} material={top} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.05, 48]} />
      </mesh>
    </group>
  );
}
