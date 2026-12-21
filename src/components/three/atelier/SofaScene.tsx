"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import type { Finish, Wood } from "@/content/site";
import { makeFabricBump, makeWoodTexture } from "../textures";

/** Per-weave surface response. Colour comes from the finish itself. */
const WEAVE = {
  leather: { roughness: 0.42, sheen: 0, clearcoat: 0.35, clearcoatRoughness: 0.4, bumpScale: 0.6 },
  boucle: { roughness: 0.95, sheen: 1, clearcoat: 0, clearcoatRoughness: 1, bumpScale: 3.2 },
  velvet: { roughness: 0.75, sheen: 1, clearcoat: 0, clearcoatRoughness: 1, bumpScale: 0.4 },
} as const;

function Sofa({ finish, wood }: { finish: Finish; wood: Wood }) {
  const bumps = useMemo(
    () => ({ leather: makeFabricBump("leather"), boucle: makeFabricBump("boucle"), velvet: makeFabricBump("velvet") }),
    [],
  );
  const grain = useMemo(() => makeWoodTexture(), []);

  const fabric = useMemo(() => new THREE.MeshPhysicalMaterial({ color: finish.color, sheenRoughness: 0.45 }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const accent = useMemo(() => new THREE.MeshPhysicalMaterial({ color: finish.accent, roughness: 0.85, sheen: 1, sheenRoughness: 0.5 }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const woodMat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: grain, color: wood.color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }), [grain]); // eslint-disable-line react-hooks/exhaustive-deps
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c49a58", metalness: 1, roughness: 0.28 }), []);

  const target = useRef({ color: new THREE.Color(finish.color), accent: new THREE.Color(finish.accent), wood: new THREE.Color(wood.color) });
  const spin = useRef({ v: 0, goal: 0 });
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    const w = WEAVE[finish.kind];
    target.current.color.set(finish.color);
    target.current.accent.set(finish.accent);
    fabric.bumpMap = bumps[finish.kind];
    fabric.bumpScale = w.bumpScale;
    fabric.roughness = w.roughness;
    fabric.sheen = w.sheen;
    fabric.sheenColor.set(finish.color).offsetHSL(0, 0, 0.15);
    fabric.clearcoat = w.clearcoat;
    fabric.clearcoatRoughness = w.clearcoatRoughness;
    fabric.needsUpdate = true;
    spin.current.goal += Math.PI * 0.35; // a small turn so the change is noticed
  }, [finish, fabric, bumps]);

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

  const r = 0.085;
  return (
    <group ref={group}>
      <group position={[0, -0.45, 0]}>
        {/* brass legs */}
        {[-1.02, 1.02].flatMap((x) =>
          [-0.36, 0.36].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.07, z]} material={brass} castShadow>
              <cylinderGeometry args={[0.022, 0.013, 0.14, 16]} />
            </mesh>
          )),
        )}
        {/* wooden plinth band */}
        <RoundedBox args={[2.34, 0.08, 0.97]} radius={0.035} smoothness={4} position={[0, 0.18, 0]} material={woodMat} castShadow />
        {/* upholstered base */}
        <RoundedBox args={[2.26, 0.2, 0.93]} radius={0.07} smoothness={5} position={[0, 0.32, 0]} material={fabric} castShadow receiveShadow />
        {/* seat cushions */}
        {[-0.515, 0.515].map((x) => (
          <RoundedBox key={x} args={[1.0, 0.17, 0.76]} radius={r} smoothness={6} position={[x, 0.5, 0.07]} material={fabric} castShadow receiveShadow />
        ))}
        {/* back frame + cushions */}
        <RoundedBox args={[2.26, 0.5, 0.18]} radius={r} smoothness={5} position={[0, 0.66, -0.38]} material={fabric} castShadow />
        {[-0.515, 0.515].map((x) => (
          <RoundedBox key={x} args={[1.0, 0.44, 0.2]} radius={0.095} smoothness={6} position={[x, 0.78, -0.23]} rotation={[-0.14, 0, 0]} material={fabric} castShadow />
        ))}
        {/* arms with walnut caps */}
        {[-1.04, 1.04].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <RoundedBox args={[0.2, 0.38, 0.93]} radius={r} smoothness={5} position={[0, 0.52, 0]} material={fabric} castShadow />
            <RoundedBox args={[0.23, 0.04, 0.66]} radius={0.018} smoothness={3} position={[0, 0.725, 0.09]} material={woodMat} castShadow />
          </group>
        ))}
        {/* scatter cushions */}
        {[-1, 1].map((s) => (
          <RoundedBox
            key={s}
            args={[0.42, 0.42, 0.11]}
            radius={0.05}
            smoothness={5}
            position={[s * 0.66, 0.78, -0.06]}
            rotation={[-0.25, s * -0.28, s * 0.06]}
            material={accent}
            castShadow
          />
        ))}
      </group>
    </group>
  );
}

export default function SofaScene({ finish, wood, active, interactive }: { finish: Finish; wood: Wood; active: boolean; interactive: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [2.7, 1.25, 3.4], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.15} />
      <spotLight position={[3, 5, 3]} angle={0.4} penumbra={1} intensity={60} color="#ffe4c4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} />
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
