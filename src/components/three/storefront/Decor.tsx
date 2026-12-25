"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { showroomPieces } from "@/content/site";
import { makeGlowTexture, makeRugTexture } from "../textures";
import { brassMaterial } from "../furniture/models";
import { LIGHT_CUES, lightLevel } from "./lights";
import { useLowPower } from "@/lib/hooks";

const FLOOR = 2.62;
const CEIL = 5.52;
const WALL_L = -4.27;
const WALL_R = 3.67;
const WALL_BACK = -8.97;

/** Seeded random so decor sits in the same place on every load. */
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ------------------------------------------------------------------ */
/*  Rugs                                                               */
/* ------------------------------------------------------------------ */

function Rug({ position, size, rotation = 0, seed, field, border }: { position: [number, number]; size: [number, number]; rotation?: number; seed: number; field: string; border: string }) {
  const mat = useMemo(() => {
    const map = makeRugTexture(seed, field, border);
    return new THREE.MeshPhysicalMaterial({ map, roughness: 1, sheen: 0.6, sheenRoughness: 0.9, sheenColor: new THREE.Color(field) });
  }, [seed, field, border]);
  return (
    <mesh position={[position[0], FLOOR + 0.006, position[1]]} rotation={[-Math.PI / 2, 0, rotation]} material={mat} receiveShadow>
      <boxGeometry args={[size[0], size[1], 0.012]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Framed photographs with picture lights                             */
/* ------------------------------------------------------------------ */

function Frame({ src, position, rotationY, width, aspect }: { src: string; position: [number, number, number]; rotationY: number; width: number; aspect: number }) {
  const h = width / aspect;
  const photo = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c120e", roughness: 0.85 }), []);
  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a1a14", roughness: 0.45, metalness: 0.1 }), []);
  const glow = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd9a0").multiplyScalar(2.2), toneMapped: false }),
    [],
  );
  const wash = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: makeGlowTexture(),
        color: "#ffcf8a",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    // Images are already decoded by the preloader, so this resolves from cache.
    let live = true;
    new THREE.TextureLoader().load(src, (t) => {
      if (!live) return;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      photo.map = t;
      photo.color.set("#ffffff");
      photo.needsUpdate = true;
    });
    return () => {
      live = false;
    };
  }, [src, photo]);

  useFrame(() => {
    const v = lightLevel(LIGHT_CUES.interior + 0.4, 1.2);
    wash.opacity = 0.35 * v;
  });

  const brass = useMemo(() => brassMaterial(), []);
  const m = 0.06; // moulding width
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* passe-partout */}
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[width + 0.12, h + 0.12]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.016]} material={photo}>
        <planeGeometry args={[width, h]} />
      </mesh>
      {/* moulding */}
      {[
        [0, h / 2 + 0.06 + m / 2, width + 0.24 + m * 2, m],
        [0, -(h / 2 + 0.06 + m / 2), width + 0.24 + m * 2, m],
        [width / 2 + 0.06 + m / 2, 0, m, h + 0.12],
        [-(width / 2 + 0.06 + m / 2), 0, m, h + 0.12],
      ].map(([x, y, w, hh], i) => (
        <mesh key={i} position={[x, y, 0.03]} material={frameMat} castShadow={false}>
          <boxGeometry args={[w, hh, 0.05]} />
        </mesh>
      ))}
      {/* picture light: brass arm + glowing slot + soft wash on the wall */}
      <group position={[0, h / 2 + 0.22, 0.12]}>
        <RoundedBox args={[width * 0.55, 0.05, 0.07]} radius={0.02} material={brass} />
        <mesh position={[0, -0.026, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow}>
          <planeGeometry args={[width * 0.5, 0.03]} />
        </mesh>
      </group>
      <mesh position={[0, h * 0.15, 0.005]} material={wash}>
        <planeGeometry args={[width * 1.6, h * 1.5]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Floor lamps                                                        */
/* ------------------------------------------------------------------ */

function FloorLamp({ position }: { position: [number, number] }) {
  const brass = useMemo(() => brassMaterial(), []);
  const shadeOut = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#efe4d2", roughness: 0.9, sheen: 1, sheenColor: new THREE.Color("#fff1dc"), emissive: "#ffcf8a", emissiveIntensity: 0, side: THREE.FrontSide }), []);
  const shadeIn = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a"), side: THREE.BackSide, toneMapped: false }), []);
  const halo = useMemo(
    () => new THREE.SpriteMaterial({ map: makeGlowTexture(), color: "#ffc47a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  );
  useFrame(() => {
    const v = lightLevel(LIGHT_CUES.interior + 0.25, 0.8, true);
    shadeOut.emissiveIntensity = 0.55 * v;
    shadeIn.color.setRGB(1.6 * v + 0.05, 1.25 * v + 0.04, 0.75 * v + 0.03);
    halo.opacity = 0.55 * v;
  });
  return (
    <group position={[position[0], FLOOR, position[1]]}>
      <mesh position={[0, 0.015, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.17, 0.19, 0.03, 32]} />
      </mesh>
      <mesh position={[0, 0.78, 0]} material={brass}>
        <cylinderGeometry args={[0.012, 0.012, 1.52, 10]} />
      </mesh>
      <group position={[0, 1.5, 0]}>
        <mesh material={shadeOut}>
          <cylinderGeometry args={[0.16, 0.22, 0.3, 40, 1, true]} />
        </mesh>
        <mesh material={shadeIn}>
          <cylinderGeometry args={[0.158, 0.218, 0.298, 40, 1, true]} />
        </mesh>
        <sprite material={halo} scale={[1.3, 1.3, 1]} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Plants: instanced leaves around a stone pot                         */
/* ------------------------------------------------------------------ */

const PLANTS: { pos: [number, number, number]; scale: number; seed: number; pot: string }[] = [
  { pos: [-3.85, FLOOR, -1.25], scale: 1.15, seed: 7, pot: "#3a2a24" },
  { pos: [3.25, FLOOR, -1.25], scale: 1.0, seed: 19, pot: "#3a2a24" },
  { pos: [-3.85, FLOOR, -8.5], scale: 1.25, seed: 31, pot: "#cfc4b4" },
  { pos: [3.25, FLOOR, -8.5], scale: 1.1, seed: 43, pot: "#cfc4b4" },
  { pos: [-0.3, FLOOR, -8.55], scale: 0.8, seed: 57, pot: "#cfc4b4" },
  // street level, either side of the stairs
  { pos: [-5.55, 0, 4.25], scale: 1.3, seed: 71, pot: "#24201e" },
  { pos: [-0.25, 0, 4.25], scale: 1.3, seed: 83, pot: "#24201e" },
];
const LEAVES = 34;

function makeLeafGeometry() {
  const g = new THREE.PlaneGeometry(0.11, 0.42, 2, 6);
  g.translate(0, 0.21, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const x = p.getX(i);
    // taper to a point and curl backwards like a real leaf
    const t = y / 0.42;
    p.setX(i, x * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.05)));
    p.setZ(i, t * t * 0.16 + Math.abs(x) * 0.35);
  }
  g.computeVertexNormals();
  return g;
}

function Plants() {
  const leafGeo = useMemo(() => makeLeafGeometry(), []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f5a32", roughness: 0.6, side: THREE.DoubleSide }), []);
  const potGeo = useMemo(() => {
    const pts = [
      [0, 0],
      [0.15, 0],
      [0.19, 0.06],
      [0.21, 0.36],
      [0.23, 0.4],
      [0.2, 0.4],
      [0.19, 0.38],
      [0, 0.38],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const mesh = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    let k = 0;
    for (const plant of PLANTS) {
      const r = rand(plant.seed * 977);
      for (let i = 0; i < LEAVES; i++) {
        const tier = i / LEAVES;
        const a = i * 2.399 + r() * 0.4; // golden angle spiral
        const lift = 0.36 + tier * 0.75 + r() * 0.1;
        o.position.set(plant.pos[0] + Math.cos(a) * 0.04, plant.pos[1] + lift * plant.scale, plant.pos[2] + Math.sin(a) * 0.04);
        o.rotation.set(0, -a + Math.PI / 2, 0);
        o.rotateX(-(0.35 + (1 - tier) * 0.75 + r() * 0.2));
        const s = plant.scale * (1.3 - tier * 0.5) * (0.85 + r() * 0.3);
        o.scale.set(s, s, s);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
        col.setHSL(0.27 + r() * 0.05, 0.38 + r() * 0.15, 0.2 + tier * 0.1 + r() * 0.06);
        m.setColorAt(k, col);
        k++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh ref={mesh} args={[leafGeo, leafMat, PLANTS.length * LEAVES]} castShadow />
      {PLANTS.map((p, i) => (
        <group key={i} position={p.pos} scale={p.scale}>
          <mesh geometry={potGeo} castShadow receiveShadow>
            <meshPhysicalMaterial color={p.pot} roughness={0.55} clearcoat={0.3} />
          </mesh>
          <mesh position={[0, 0.375, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.19, 24]} />
            <meshStandardMaterial color="#2b1f18" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Volumetric downlight cones (fake, additive)                        */
/* ------------------------------------------------------------------ */

const coneVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const coneFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    float facing = abs(dot(normalize(vNormalV), normalize(vViewDir)));
    float edge = pow(facing, 1.6);           // soft at the silhouette
    float fall = pow(vUv.y, 1.8);           // bright at the lamp, gone at the floor
    gl_FragColor = vec4(uColor * edge * fall * uIntensity, 1.0);
  }
`;

function LightCones() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: coneVert,
        fragmentShader: coneFrag,
        uniforms: { uColor: { value: new THREE.Color("#ffcf8a") }, uIntensity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const h = CEIL - FLOOR - 0.02;
  const geo = useMemo(() => new THREE.CylinderGeometry(0.06, 1.05, h, 40, 1, true), [h]);
  useFrame(() => {
    mat.uniforms.uIntensity.value = 0.11 * lightLevel(LIGHT_CUES.interior + 0.1, 1.4, true);
  });
  return (
    <group>
      {showroomPieces.map((p) => (
        <mesh key={p.id} geometry={geo} material={mat} position={[p.position[0], FLOOR + h / 2, p.position[1] + (p.model.type === "bed" ? 0.25 : 0)]} renderOrder={2} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Dust motes drifting through the light                              */
/* ------------------------------------------------------------------ */

const dustVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  varying float vTwinkle;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.11 + aSeed * 6.28) * 0.25;
    p.y += sin(uTime * 0.07 + aSeed * 12.0) * 0.18;
    p.z += cos(uTime * 0.09 + aSeed * 9.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (1.0 + aSeed) / -mv.z;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const dustFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * uOpacity * vTwinkle);
  }
`;

function Dust({ count = 520 }: { count?: number }) {
  const geo = useMemo(() => {
    const r = rand(1234);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -4.0 + r() * 7.4;
      pos[i * 3 + 1] = FLOOR + 0.2 + r() * 2.7;
      pos[i * 3 + 2] = -1.0 - r() * 7.6;
      seed[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        uniforms: { uTime: { value: 0 }, uSize: { value: 22 }, uColor: { value: new THREE.Color("#ffe3b8") }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uOpacity.value = 0.5 * lightLevel(LIGHT_CUES.interior + 0.6, 2);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={3} />;
}

/* ------------------------------------------------------------------ */

/** Styling for the showroom floor: rugs, art, lamps, plants, light beams and dust. */
export function Decor() {
  const low = useLowPower();
  return (
    <group>
      {/* one large rug anchoring the sofa arc, one under each bed */}
      <Rug position={[-0.3, -3.75]} size={[6.6, 3.1]} seed={3} field="#bfae95" border="#5b3a2c" />
      <Rug position={[-2.2, -7.05]} size={[2.9, 2.4]} seed={5} field="#8e6a55" border="#3d2a22" />
      <Rug position={[1.6, -7.05]} size={[2.9, 2.4]} seed={9} field="#a3907a" border="#4a2e24" />

      {/* gallery wall */}
      <Frame src="/images/showroom-lounge.webp" position={[WALL_L, 4.15, -3.2]} rotationY={Math.PI / 2} width={1.7} aspect={1280 / 621} />
      <Frame src="/images/sofa-sculpted-walnut-arm.webp" position={[WALL_L, 4.05, -6.1]} rotationY={Math.PI / 2} width={1.1} aspect={4 / 3} />
      <Frame src="/images/showroom-woven-sofas.webp" position={[WALL_R, 4.05, -3.4]} rotationY={-Math.PI / 2} width={1.2} aspect={4 / 3} />
      <Frame src="/images/bed-walnut-storage.webp" position={[WALL_R, 4.1, -6.2]} rotationY={-Math.PI / 2} width={0.75} aspect={765 / 1020} />
      <Frame src="/images/showroom-floor.webp" position={[-0.3, 4.55, WALL_BACK]} rotationY={0} width={1.25} aspect={4 / 3} />

      <FloorLamp position={[-4.0, -5.35]} />
      <FloorLamp position={[3.35, -5.3]} />

      <Plants />
      <LightCones />
      {!low && <Dust />}
    </group>
  );
}
