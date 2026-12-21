"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, Sky, Stars } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Storefront } from "./Storefront";
import { makePavingTextures } from "../textures";
import { app, scroll } from "@/lib/store";

/*
 * Camera keyframes. `t` is hero scroll progress (0..1) at which the camera reaches that point.
 * street → up the facade → logo → down to the canopy → glass → inside → walk past the pieces.
 */
const KEYS: { t: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { t: 0.0, pos: [0.6, 3.0, 27], look: [-0.3, 8.6, 0] },
  { t: 0.15, pos: [4.2, 8.5, 17.5], look: [0.3, 11.6, 0] },
  { t: 0.3, pos: [-0.6, 13.2, 8.6], look: [0.8, 13.3, 0] },
  { t: 0.43, pos: [-3.6, 7.0, 9.5], look: [-0.6, 5.6, -1] },
  { t: 0.54, pos: [-1.3, 4.3, 2.8], look: [-1.3, 4.0, -4] },
  { t: 0.62, pos: [-1.3, 4.25, -1.0], look: [-1.6, 3.4, -5] },
  { t: 0.7, pos: [-2.5, 4.2, -1.6], look: [-2.8, 3.25, -5] },
  { t: 0.85, pos: [-0.3, 4.25, -1.9], look: [-0.3, 3.2, -6.5] },
  { t: 1.0, pos: [1.9, 4.2, -1.7], look: [2.1, 3.2, -5.6] },
];

/** Map hero progress to the curve parameter so each keyframe lands exactly at its `t`. */
function curveParam(p: number) {
  const n = KEYS.length - 1;
  for (let i = 0; i < n; i++) {
    if (p <= KEYS[i + 1].t) {
      const f = (p - KEYS[i].t) / (KEYS[i + 1].t - KEYS[i].t);
      return (i + THREE.MathUtils.clamp(f, 0, 1)) / n;
    }
  }
  return 1;
}

function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size } = useThree();
  const posCurve = useMemo(() => new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal"), []);
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, "centripetal"), []);
  const t = useRef(0);
  const look = useRef(new THREE.Vector3());
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const mouse = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const target = scroll.hero;
    t.current = reduced ? target : THREE.MathUtils.damp(t.current, target, 3.2, dt);
    const u = curveParam(t.current);

    posCurve.getPoint(u, tmp);
    const lookAt = lookCurve.getPoint(u, look.current);

    // Narrow (portrait) screens step back outside so the facade still fits; no pull once inside.
    const aspect = size.width / size.height;
    const outside = 1 - THREE.MathUtils.smoothstep(t.current, 0.42, 0.56);
    const pull = 1 + (THREE.MathUtils.clamp(1.15 / aspect, 1, 1.9) - 1) * outside;
    tmp.sub(lookAt).multiplyScalar(pull).add(lookAt);

    // pointer drift: wide outside, a gentle head-turn inside
    if (!reduced) {
      mouse.current.x = THREE.MathUtils.damp(mouse.current.x, scroll.pointer.x, 2.5, dt);
      mouse.current.y = THREE.MathUtils.damp(mouse.current.y, scroll.pointer.y, 2.5, dt);
      const k = 0.15 + 0.85 * outside;
      tmp.x += mouse.current.x * 1.4 * k;
      tmp.y += mouse.current.y * 0.7 * k;
      lookAt.x += mouse.current.x * 0.8 * (1 - outside);
      lookAt.y += mouse.current.y * 0.3 * (1 - outside);
    }
    camera.position.copy(tmp);
    camera.lookAt(lookAt);
  });
  return null;
}

function Ground({ low }: { low: boolean }) {
  const { map, roughness } = useMemo(() => makePavingTextures(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]} receiveShadow>
        <planeGeometry args={[60, 28]} />
        {low ? (
          <meshStandardMaterial map={map} roughnessMap={roughness} roughness={0.9} />
        ) : (
          <MeshReflectorMaterial
            map={map}
            roughnessMap={roughness}
            roughness={0.85}
            metalness={0.05}
            blur={[240, 80]}
            resolution={256}
            mixBlur={1.2}
            mixStrength={1.6}
            mixContrast={1}
            mirror={0.35}
            depthScale={0.8}
            minDepthThreshold={0.6}
            maxDepthThreshold={1.2}
          />
        )}
      </mesh>
      {/* road beyond the pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 34]} receiveShadow>
        <planeGeometry args={[120, 30]} />
        <meshStandardMaterial color="#26262a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.07, 20]} receiveShadow>
        <boxGeometry args={[60, 0.15, 0.3]} />
        <meshStandardMaterial color="#9a9a96" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Lets the preloader know the scene (fonts included) is on screen.
 * Also freezes the shadow map: nothing in the street moves, so shadows are drawn once
 * instead of re-rendering every caster every frame.
 */
function Ready() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    let alive = true;
    // Compile every material's shader now, behind the loader, instead of on the first visible frame.
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        requestAnimationFrame(() => requestAnimationFrame(() => app.set({ heroReady: true })));
      });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  return null;
}

export default function StorefrontScene({ active, low, reduced }: { active: boolean; low: boolean; reduced: boolean }) {
  return (
    <Canvas
      shadows={!low}
      dpr={low ? [1, 1.25] : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 38, near: 0.1, far: 400, position: [0.6, 3, 27] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#1a2033"]} />
      <fog attach="fog" args={["#2a2a3a", 40, 140]} />

      {/* dusk: sun just under the horizon behind the viewer's left shoulder */}
      <Sky distance={4500} sunPosition={[-60, 1.2, 100]} turbidity={7} rayleigh={2.6} mieCoefficient={0.006} mieDirectionalG={0.86} />
      <Stars radius={180} depth={40} count={900} factor={3} fade speed={0.4} />

      <hemisphereLight args={["#7d8fb8", "#3a2620", 0.55]} />
      <directionalLight
        position={[-18, 22, 26]}
        intensity={0.7}
        color="#b9c6ff"
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={20}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
      />

      {/* reflections for glass and polished stone */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#141a2a"]} />
        <Lightformer form="rect" intensity={2.2} color="#ff9e62" position={[0, 2, 40]} scale={[80, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#6d82c4" position={[0, 30, 10]} rotation-x={Math.PI / 2} scale={[60, 40, 1]} />
        <Lightformer form="circle" intensity={3} color="#ffd29a" position={[12, 6, 14]} scale={3} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[-20, 8, 10]} rotation-y={Math.PI / 2} scale={[20, 4, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Storefront />
        <Ground low={low} />
        <Ready />
      </Suspense>

      <CameraRig reduced={reduced} />

      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.2} intensity={0.85} radius={0.72} />
          <Vignette offset={0.28} darkness={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
