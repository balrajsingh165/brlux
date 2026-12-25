"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AccumulativeShadows, Environment, RandomizedLight, SoftShadows, useGLTF, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { photos } from "@/content/site";
import { app, heroState, pointer } from "@/lib/store";

/**
 * A furnished showroom corner in real-time 3D. The furniture is CC0 photogrammetry-grade models from
 * Poly Haven (public/3d/models), lit by a real interior HDRI plus daylight through a window, with
 * soft shadows, ambient occlusion and a filmic grade. Scroll moves the camera through the room.
 */

const M = (id: string) => `/3d/models/${id}.glb`;
const T = (id: string) => `/3d/textures/${id}`;

// Room extents in metres
const W = 9; // x: -4.5 .. 4.5
const H = 3.2;
const BACK = -3.5;
const FRONT = 5;
const DEPTH = FRONT - BACK;

/* ------------------------------------------------------------------ camera */

const camPos = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 1.0, 2.7),
  new THREE.Vector3(1.6, 1.3, 3.4),
  new THREE.Vector3(2.4, 1.5, 3.3),
  new THREE.Vector3(-0.6, 1.35, 3.9),
  new THREE.Vector3(-2.5, 1.2, 2.7),
]);
const camLook = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 0.6, -1.3),
  new THREE.Vector3(-0.2, 0.7, -1.0),
  new THREE.Vector3(-0.6, 0.75, -0.9),
  new THREE.Vector3(0.0, 0.85, -1.4),
  new THREE.Vector3(0.7, 0.75, -1.3),
]);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const vPos = new THREE.Vector3();
const vLook = new THREE.Vector3();
const vSide = new THREE.Vector3();

function CameraRig() {
  const p = useRef(0);
  const m = useRef({ x: 0, y: 0 });
  useFrame(({ camera }, dt) => {
    p.current = THREE.MathUtils.damp(p.current, heroState.p, 6, dt);
    m.current.x = THREE.MathUtils.damp(m.current.x, pointer.x, 2.5, dt);
    m.current.y = THREE.MathUtils.damp(m.current.y, pointer.y, 2.5, dt);

    const s = app.get().introStartedAt;
    const intro = s == null ? 0 : Math.min(1, (performance.now() - s) / 2600);
    const t = ease(Math.min(1, p.current));

    camPos.getPoint(t, vPos);
    camLook.getPoint(t, vLook);
    // settle in from slightly further back during the intro
    const back = (1 - ease(intro)) * 0.55;
    vSide.subVectors(vPos, vLook).normalize();
    vPos.addScaledVector(vSide, back);
    // hand-held parallax
    vPos.x += m.current.x * 0.12;
    vPos.y += m.current.y * 0.06;
    camera.position.copy(vPos);
    camera.lookAt(vLook);
    // keep roughly the same horizontal view on narrow screens
    const cam = camera as THREE.PerspectiveCamera;
    const hTan = Math.tan(THREE.MathUtils.degToRad(26));
    const fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(hTan / cam.aspect)), 34, 64);
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

/* ------------------------------------------------------------------ materials */

function useSurface(id: string, repeat: [number, number], tint = "#ffffff", rough = 1) {
  const [map, normalMap, roughnessMap] = useTexture([`${T(id)}_color.webp`, `${T(id)}_normal.webp`, `${T(id)}_rough.webp`]);
  return useMemo(() => {
    const ts = [map, normalMap, roughnessMap].map((t) => {
      const c = t.clone();
      c.wrapS = c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(...repeat);
      c.anisotropy = 8;
      c.needsUpdate = true;
      return c;
    });
    ts[0].colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: ts[0],
      normalMap: ts[1],
      roughnessMap: ts[2],
      roughness: rough,
      color: tint,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, normalMap, roughnessMap, tint, rough, repeat[0], repeat[1]]);
}

/* ------------------------------------------------------------------ room */

function Room() {
  const floor = useSurface("herringbone_parquet", [W / 1.6, DEPTH / 1.6], "#f2e6d8", 0.9);
  const wall = useSurface("plastered_wall_04", [3, 1.2], "#fff1de");
  const wallSide = useSurface("plastered_wall_04", [3, 1.2], "#fff1de");
  const marble = useSurface("marble_01", [1, 1], "#f4ece2", 0.6);
  const rugMat = useMemo(
    () => {
      const n = wall.normalMap!.clone();
      n.repeat.set(14, 10);
      n.needsUpdate = true;
      return new THREE.MeshStandardMaterial({ color: "#9c8b78", roughness: 1, normalMap: n, normalScale: new THREE.Vector2(3, 3) });
    },
    [wall],
  );
  const slat = useMemo(() => {
    const m = floor.map!.clone();
    m.repeat.set(0.08, 1.2);
    m.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({ map: m, color: "#6a4632", roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45 });
  }, [floor]);
  const slatBack = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a1a12", roughness: 0.9 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a062", metalness: 1, roughness: 0.28 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8dccb", roughness: 0.6 }), []);
  const daylight = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6ea").multiplyScalar(2.4), toneMapped: false }), []);
  const art = useTexture(photos.rosso.src);
  useLayoutEffect(() => {
    art.colorSpace = THREE.SRGBColorSpace;
  }, [art]);

  // window opening in the right wall: z from -2.4 to 1.8, y from 0.35 to 2.85
  const win = { z0: -2.4, z1: 1.8, y0: 0.35, y1: 2.85 };
  const slats = Array.from({ length: 36 }, (_, i) => -2.2 + i * 0.125);

  return (
    <group>
      {/* floor and ceiling */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, (BACK + FRONT) / 2]} receiveShadow material={floor}>
        <planeGeometry args={[W, DEPTH]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, H, (BACK + FRONT) / 2]} material={trim}>
        <planeGeometry args={[W, DEPTH]} />
      </mesh>

      {/* back wall with a walnut slat feature behind the sofa */}
      <mesh position={[0, H / 2, BACK]} receiveShadow material={slatBack}>
        <planeGeometry args={[W, H]} />
      </mesh>
      {/* plaster either side of the slat panel */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 3.375, H / 2, BACK + 0.06]} receiveShadow material={wall}>
          <boxGeometry args={[2.25, H, 0.04]} />
        </mesh>
      ))}
      {slats.map((x) => (
        <mesh key={x} position={[x, H / 2, BACK + 0.03]} castShadow receiveShadow material={slat}>
          <boxGeometry args={[0.1, H, 0.06]} />
        </mesh>
      ))}

      {/* left wall with framed photograph */}
      <mesh position={[-W / 2, H / 2, (BACK + FRONT) / 2]} rotation-y={Math.PI / 2} receiveShadow material={wallSide}>
        <planeGeometry args={[DEPTH, H]} />
      </mesh>
      <group position={[-W / 2 + 0.03, 1.6, -0.6]} rotation-y={Math.PI / 2}>
        <mesh castShadow material={brass}>
          <boxGeometry args={[1.56, 1.16, 0.04]} />
        </mesh>
        <mesh position-z={0.021}>
          <planeGeometry args={[1.48, 1.08]} />
          <meshStandardMaterial map={art} roughness={0.45} />
        </mesh>
      </group>

      {/* right wall, built around a tall window so the sun throws its shape on the floor */}
      <group position-x={W / 2}>
        {[
          // [zCentre, yCentre, zSize, ySize]
          [(BACK + win.z0) / 2, H / 2, win.z0 - BACK, H],
          [(win.z1 + FRONT) / 2, H / 2, FRONT - win.z1, H],
          [(win.z0 + win.z1) / 2, win.y0 / 2, win.z1 - win.z0, win.y0],
          [(win.z0 + win.z1) / 2, (win.y1 + H) / 2, win.z1 - win.z0, H - win.y1],
        ].map(([z, y, sz, sy], i) => (
          <mesh key={i} position={[0.1, y, z]} castShadow receiveShadow material={wallSide}>
            <boxGeometry args={[0.2, sy, sz]} />
          </mesh>
        ))}
        {/* mullions */}
        {[-1.35, -0.3, 0.75].map((z) => (
          <mesh key={z} position={[0.05, (win.y0 + win.y1) / 2, z]} castShadow material={slat}>
            <boxGeometry args={[0.06, win.y1 - win.y0, 0.05]} />
          </mesh>
        ))}
        <mesh position={[0.05, 1.95, (win.z0 + win.z1) / 2]} castShadow material={slat}>
          <boxGeometry args={[0.06, 0.05, win.z1 - win.z0]} />
        </mesh>
        {/* bright daylight beyond the glass */}
        <mesh position={[0.6, H / 2, (win.z0 + win.z1) / 2]} rotation-y={-Math.PI / 2} material={daylight}>
          <planeGeometry args={[8, 5]} />
        </mesh>
      </group>

      {/* skirting */}
      <mesh position={[0, 0.05, BACK + 0.06]} material={trim} receiveShadow>
        <boxGeometry args={[W, 0.1, 0.02]} />
      </mesh>
      <mesh position={[-W / 2 + 0.01, 0.05, (BACK + FRONT) / 2]} material={trim} receiveShadow>
        <boxGeometry args={[0.02, 0.1, DEPTH]} />
      </mesh>

      {/* wool rug */}
      <mesh position={[0, 0.008, -0.35]} receiveShadow material={rugMat}>
        <boxGeometry args={[3.6, 0.016, 2.7]} />
      </mesh>

      {/* stone plinth under the floor vase */}
      <mesh position={[2.45, 0.15, -2.75]} castShadow receiveShadow material={marble}>
        <boxGeometry args={[0.6, 0.3, 0.6]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ furniture */

type PieceProps = { id: string; position: [number, number, number]; rotation?: number; scale?: number };

function Piece({ id, position, rotation = 0, scale = 1 }: PieceProps) {
  const { scene } = useGLTF(M(id));
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);
  return <primitive object={scene} position={position} rotation-y={rotation} scale={scale} />;
}

const face = (x: number, z: number, tx = 0, tz = -0.2) => Math.atan2(tx - x, tz - z);

function Furniture() {
  return (
    <group>
      <Piece id="sofa_02" position={[0, 0.016, -1.75]} scale={1.12} />
      <Piece id="coffee_table_round_01" position={[0, 0.016, -0.25]} scale={0.78} />
      <Piece id="ceramic_vase_01" position={[0.22, 0.016 + 0.49 * 0.78, -0.18]} scale={0.8} />
      <Piece id="mid_century_lounge_chair" position={[-1.75, 0.016, 0.15]} rotation={face(-1.75, 0.15)} />
      <Piece id="modern_arm_chair_01" position={[1.7, 0.016, 0.3]} rotation={face(1.7, 0.3)} />
      <Piece id="Ottoman_01" position={[-2.35, 0.016, 1.25]} rotation={0.5} scale={0.85} />
      <Piece id="potted_plant_02" position={[-2.95, 0, -2.75]} rotation={0.6} scale={1.35} />
      <Piece id="brass_vase_01" position={[2.45, 0.3, -2.75]} scale={1} />
      <Piece id="modern_ceiling_lamp_01" position={[0, H - 1.17, -0.25]} scale={1} />
    </group>
  );
}

/* ------------------------------------------------------------------ lights */

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    const s = sun.current;
    if (!s) return;
    s.target.position.set(-0.5, 0, -0.6);
    scene.add(s.target);
    return () => void scene.remove(s.target);
  }, [scene]);

  return (
    <>
      {/* low afternoon sun through the window */}
      <directionalLight
        ref={sun}
        position={[9, 4.4, 2.2]}
        intensity={6}
        color="#ffdcb0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={20}
      />
      {/* warm pendant over the table */}
      <pointLight position={[0, H - 1.05, -0.25]} intensity={2.2} distance={5} decay={2} color="#ffc98a" />
      {/* picture light on the photograph */}
      <Spot position={[-3.6, 2.9, -0.6]} target={[-4.5, 1.6, -0.6]} angle={0.55} intensity={7} distance={4} color="#ffd9a8" />
      {/* soft fill from the room side the camera stands in */}
      <Spot position={[0, H - 0.05, 3]} target={[0, 0, -1.5]} angle={0.9} intensity={2.5} distance={8} color="#ffe7cc" />
    </>
  );
}

function Spot({ position, target, ...props }: { position: [number, number, number]; target: [number, number, number]; angle: number; intensity: number; distance: number; color: string }) {
  const ref = useRef<THREE.SpotLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...target);
    scene.add(l.target);
    return () => void scene.remove(l.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
  return <spotLight ref={ref} position={position} penumbra={0.9} decay={2} {...props} />;
}

/* ------------------------------------------------------------------ readiness */

function Ready() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) requestAnimationFrame(() => requestAnimationFrame(() => app.set({ ready: true })));
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);
  return null;
}

/* ------------------------------------------------------------------ canvas */

export default function ShowroomScene({ active, lowPower }: { active: boolean; lowPower: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={lowPower ? [1, 1.25] : [1, 1.6]}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false, toneMapping: THREE.NoToneMapping }}
      camera={{ fov: 34, near: 0.1, far: 40, position: [0, 1, 2.7] }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <color attach="background" args={["#1c120e"]} />
      {!lowPower && <SoftShadows size={18} samples={10} focus={0.5} />}
      <Suspense fallback={null}>
        <Environment files="/3d/hdri/hotel_room_1k.hdr" environmentIntensity={0.42} />
        <Room />
        <Furniture />
        <AccumulativeShadows frames={lowPower ? 30 : 80} temporal alphaTest={0.75} opacity={0.85} scale={9} color="#2a1a10" position={[0, 0.018, -0.6]}>
          <RandomizedLight amount={8} radius={4} ambient={0.6} intensity={1.4} position={[1.5, 5, 1.5]} bias={0.001} />
        </AccumulativeShadows>
        <Lights />
        <CameraRig />
        <Ready />
      </Suspense>
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO aoRadius={0.5} distanceFalloff={0.4} intensity={lowPower ? 2.5 : 3.5} quality={lowPower ? "performance" : "medium"} halfRes={lowPower} />
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.55} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.32} darkness={0.5} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.12} />
      </EffectComposer>
    </Canvas>
  );
}

[
  "sofa_02",
  "coffee_table_round_01",
  "ceramic_vase_01",
  "mid_century_lounge_chair",
  "modern_arm_chair_01",
  "Ottoman_01",
  "potted_plant_02",
  "brass_vase_01",
  "modern_ceiling_lamp_01",
].forEach((id) => useGLTF.preload(M(id)));
