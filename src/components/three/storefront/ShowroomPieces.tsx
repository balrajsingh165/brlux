"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { showroomPieces, type ShowroomPiece } from "@/content/site";
import { app, scroll, useApp } from "@/lib/store";
import { BedModel, brassMaterial, CoffeeTableModel, marbleMaterial, SofaModel, upholstery, woodMaterial } from "../furniture/models";

import { BROWSE_FROM } from "./browse";

const FLOOR = 2.62;

function Piece({ piece, brass, marble }: { piece: ShowroomPiece; brass: THREE.Material; marble: THREE.Material }) {
  const selected = useApp((s) => s.piece === piece.id);
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const hotspot = useRef<HTMLButtonElement>(null);

  const mats = useMemo(() => {
    const m = piece.model;
    if (m.type === "sofa") {
      return {
        kind: "sofa" as const,
        fabric: upholstery(m.weave, m.color),
        accent: new THREE.MeshPhysicalMaterial({ color: m.accent, roughness: 0.85, sheen: 1, sheenRoughness: 0.5 }),
        wood: woodMaterial(m.wood),
      };
    }
    return {
      kind: "bed" as const,
      frame: upholstery(m.frameWeave, m.frame),
      panel: m.panel === "marble" ? marble : upholstery("leather", "#3e2a22"),
      wood: woodMaterial(m.wood),
    };
  }, [piece, marble]);

  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8c07a").multiplyScalar(3), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
    [],
  );

  useFrame((_, dt) => {
    const browsing = scroll.hero > BROWSE_FROM;
    ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, selected && browsing ? 0.9 : 0, 6, dt);
    if (ring.current) ring.current.rotation.z += dt * 0.4;
    if (group.current) group.current.position.y = THREE.MathUtils.damp(group.current.position.y, selected && browsing ? 0.03 : 0, 6, dt);
    if (hotspot.current) {
      const show = browsing ? Math.min(1, (scroll.hero - BROWSE_FROM) * 25) : 0;
      hotspot.current.style.opacity = String(show);
      hotspot.current.style.pointerEvents = show > 0.5 ? "auto" : "none";
    }
  });

  const pick = (e?: ThreeEvent<PointerEvent>) => {
    if (scroll.hero < BROWSE_FROM) return;
    e?.stopPropagation();
    if (app.get().piece !== piece.id) app.set({ piece: piece.id });
    document.body.style.cursor = "pointer";
  };

  const isBed = piece.model.type === "bed";
  const ringR = isBed ? 1.75 : 1.35;

  return (
    <group position={[piece.position[0], FLOOR, piece.position[1]]} rotation={[0, piece.rotation, 0]}>
      <group ref={group} onPointerOver={pick} onPointerOut={() => (document.body.style.cursor = "")}>
        {mats.kind === "sofa" ? (
          <SofaModel fabric={mats.fabric} accent={mats.accent} wood={mats.wood} metal={brass} />
        ) : (
          <BedModel frame={mats.frame} panel={mats.panel} wood={mats.wood} metal={brass} />
        )}
      </group>

      {/* brass light ring on the floor when selected */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, isBed ? -0.1 : 0]} material={ringMat}>
        <ringGeometry args={[ringR, ringR + 0.025, 96]} />
      </mesh>

      <Html position={[0, isBed ? 1.75 : 1.25, 0]} center zIndexRange={[30, 0]}>
        <button
          ref={hotspot}
          type="button"
          aria-label={`About the ${piece.name}`}
          onPointerEnter={() => pick()}
          onClick={() => pick()}
          onFocus={() => pick()}
          className="group relative flex h-9 w-9 items-center justify-center opacity-0"
        >
          <span className={`absolute inset-0 rounded-full border border-brass-soft/70 ${selected ? "" : "animate-ping"}`} />
          <span className={`relative h-3 w-3 rounded-full transition-transform duration-500 ${selected ? "scale-150 bg-linen" : "bg-brass"}`} />
        </button>
      </Html>
    </group>
  );
}

export function ShowroomPieces() {
  const brass = useMemo(() => brassMaterial(), []);
  const marble = useMemo(() => marbleMaterial(), []);
  const darkStone = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2f2b2a", roughness: 0.15, clearcoat: 1 }), []);
  return (
    <group>
      {showroomPieces.map((p) => (
        <Piece key={p.id} piece={p} brass={brass} marble={marble} />
      ))}
      {/* coffee tables in front of the sofas */}
      <group position={[-0.3, FLOOR, -3.35]}>
        <CoffeeTableModel top={darkStone} metal={brass} />
      </group>
      <group position={[-2.4, FLOOR, -3.0]} scale={0.75}>
        <CoffeeTableModel top={marble} metal={brass} />
      </group>
    </group>
  );
}
