"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, OrbitControls } from "@react-three/drei";
import type { Finish, Wood } from "@/content/site";
import { applyWeave, brassMaterial, SofaModel, upholstery, woodMaterial } from "../furniture/models";

function Sofa({ finish, wood }: { finish: Finish; wood: Wood }) {
  const fabric = useMemo(() => upholstery(finish.kind, finish.color), []); // eslint-disable-line react-hooks/exhaustive-deps
  const accent = useMemo(() => new THREE.MeshPhysicalMaterial({ color: finish.accent, roughness: 0.85, sheen: 1, sheenRoughness: 0.5 }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const woodMat = useMemo(() => woodMaterial(wood.color), []); // eslint-disable-line react-hooks/exhaustive-deps
  const brass = useMemo(() => brassMaterial(), []);

  const target = useRef({ color: new THREE.Color(finish.color), accent: new THREE.Color(finish.accent), wood: new THREE.Color(wood.color) });
  const spin = useRef({ v: 0, goal: 0 });
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    target.current.color.set(finish.color);
    target.current.accent.set(finish.accent);
    applyWeave(fabric, finish.kind, finish.color);
    spin.current.goal += Math.PI * 0.35; // a small turn so the change is noticed
  }, [finish, fabric]);

  useEffect(() => {
    target.current.wood.set(wood.color);
  }, [wood]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 5);
    fabric.color.lerp(target.current.color, k);
    accent.color.lerp(target.current.accent, k);
    woodMat.color.lerp(target.current.wood, k);
    spin.current.v = THREE.MathUtils.damp(spin.current.v, spin.current.goal, 3, dt);
    if (group.current) group.current.rotation.y = spin.current.v;
  });

  return (
    <group ref={group}>
      <group position={[0, -0.45, 0]}>
        <SofaModel fabric={fabric} accent={accent} wood={woodMat} metal={brass} />
      </group>
    </group>
  );
}

export default function SofaScene({ finish, wood, active, interactive }: { finish: Finish; wood: Wood; active: boolean; interactive: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [2.7, 1.25, 3.4], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.15} />
      <spotLight position={[3, 5, 3]} angle={0.4} penumbra={1} intensity={60} color="#ffe4c4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0001} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff2e0" position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9b0" position={[-4, 1.5, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#b9c4ff" position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[3, 2, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 1, 5]} scale={2} />
      </Environment>

      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.15} floatingRange={[-0.02, 0.04]}>
        <Sofa finish={finish} wood={wood} />
      </Float>
      <ContactShadows position={[0, -0.46, 0]} opacity={0.6} scale={6} blur={2.4} far={1.5} color="#120a07" />

      <OrbitControls
        enabled={interactive}
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.48}
        target={[0, 0.05, 0]}
      />
    </Canvas>
  );
}
