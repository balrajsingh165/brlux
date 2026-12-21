"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import { makeGraniteTexture, makeJaliTextures, makeGlowTexture } from "../textures";
import { LIGHT_CUES, lightLevel } from "./lights";

const FONT = "/fonts/bodoni-moda-latin-700-normal.woff";
const FONT_SEMI = "/fonts/bodoni-moda-latin-600-normal.woff";

const MAHOGANY = "#4a2520";
const MAHOGANY_DARK = "#33201c";
const PLASTER = "#e9e4dc";
const STEEL = "#2b2b2e";

/* ------------------------------------------------------------------ */
/*  Material helpers                                                   */
/* ------------------------------------------------------------------ */

/** A material whose emissive ramps up on its light cue. */
function useLit(
  params: THREE.MeshStandardMaterialParameters & { peak: number; cue: number; dur?: number; flicker?: boolean },
) {
  const { peak, cue, dur, flicker, ...rest } = params;
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ emissiveIntensity: 0, ...rest }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useFrame(() => {
    mat.emissiveIntensity = peak * lightLevel(cue, dur, flicker);
  });
  return mat;
}

/** Channel-letter signage: a lit face with a dark return behind it for depth. */
function Sign({
  children,
  size,
  position,
  face,
  letterSpacing = 0.06,
  font = FONT,
}: {
  children: string;
  size: number;
  position: [number, number, number];
  face: THREE.Material;
  letterSpacing?: number;
  font?: string;
}) {
  const ret = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7d7166", roughness: 0.6 }), []);
  const depth = size * 0.07;
  return (
    <group position={position}>
      {[0.33, 0.66].map((k) => (
        <Text key={k} font={font} fontSize={size} letterSpacing={letterSpacing} anchorX="center" anchorY="middle" position={[0, -depth * 0.15 * k, -depth * k]}>
          {children}
          <primitive object={ret} attach="material" />
        </Text>
      ))}
      <Text font={font} fontSize={size} letterSpacing={letterSpacing} anchorX="center" anchorY="middle">
        {children}
        <primitive object={face} attach="material" />
      </Text>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

function Stairs() {
  const granite = useMemo(() => makeGraniteTexture(), []);
  const steps = 12;
  const rise = 2.6 / steps;
  const run = 0.34;
  const width = 4.1;
  const x = -2.95;
  const front = steps * run;

  const parapet = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(front + 0.25, 0);
    s.lineTo(front + 0.25, 0.55);
    s.lineTo(0, 2.6 + 0.55);
    s.lineTo(0, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: false });
    return g;
  }, [front]);

  // handrail follows the stair pitch
  const railLen = Math.hypot(front, 2.6);
  const pitch = Math.atan2(2.6, front);

  return (
    <group>
      {Array.from({ length: steps }, (_, i) => (
        <mesh key={i} position={[x, ((i + 1) * rise) / 2, front - (i + 0.5) * run]} castShadow receiveShadow>
          <boxGeometry args={[width, (i + 1) * rise, run]} />
          <meshStandardMaterial map={granite} roughness={0.35} metalness={0.05} />
        </mesh>
      ))}
      {/* nosing lines catch the light on each tread */}
      {Array.from({ length: steps }, (_, i) => (
        <mesh key={`n${i}`} position={[x, (i + 1) * rise + 0.004, front - i * run - 0.02]}>
          <boxGeometry args={[width, 0.01, 0.035]} />
          <meshStandardMaterial color="#c9c9cc" roughness={0.2} metalness={0.3} />
        </mesh>
      ))}
      {/* white side parapet (shape is drawn in z/y, so rotate it into place) */}
      <mesh geometry={parapet} position={[-0.9, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PLASTER} roughness={0.85} />
      </mesh>
      {/* steel handrail + posts */}
      <group position={[-0.76, 0, 0]}>
        <mesh position={[0, 2.6 / 2 + 1.5, front / 2]} rotation={[pitch, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, railLen + 0.4, 12]} />
          <meshStandardMaterial color="#d6d8dc" metalness={1} roughness={0.22} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const zz = (i / 4) * front;
          const yy = 2.6 - (zz / front) * 2.6 + 0.55;
          return (
            <mesh key={i} position={[0, yy + 0.45, zz]}>
              <cylinderGeometry args={[0.018, 0.018, 0.9, 8]} />
              <meshStandardMaterial color="#d6d8dc" metalness={1} roughness={0.25} />
            </mesh>
          );
        })}
      </group>
      {/* landing in front of the glass */}
      <mesh position={[-2.1, 2.55, -0.25]} receiveShadow>
        <boxGeometry args={[5.8, 0.1, 0.9]} />
        <meshStandardMaterial map={granite} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Plinth() {
  const shopGlow = useLit({ color: "#000", emissive: "#ffb46b", peak: 1.6, cue: LIGHT_CUES.fascia });
  return (
    <group>
      {/* white base under the showroom with the lower shop opening */}
      <mesh position={[-0.1, 1.3, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[1, 2.6, 1]} />
        <meshStandardMaterial color={PLASTER} roughness={0.9} />
      </mesh>
      <mesh position={[4.2, 1.3, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.6, 1]} />
        <meshStandardMaterial color={PLASTER} roughness={0.9} />
      </mesh>
      <mesh position={[1.9, 2.45, -0.5]} castShadow>
        <boxGeometry args={[3, 0.3, 1]} />
        <meshStandardMaterial color={PLASTER} roughness={0.9} />
      </mesh>
      {/* recess + warm interior */}
      <mesh position={[1.9, 1.15, -2.2]}>
        <boxGeometry args={[3, 2.3, 0.1]} />
        <primitive object={shopGlow} attach="material" />
      </mesh>
      <mesh position={[1.9, 1.15, -1.1]}>
        <boxGeometry args={[3, 2.3, 2.2]} />
        <meshStandardMaterial color="#2a1d17" side={THREE.BackSide} roughness={1} />
      </mesh>
      {/* slab edge under the glass */}
      <mesh position={[-0.3, 2.65, -0.45]} castShadow>
        <boxGeometry args={[8.6, 0.12, 0.3]} />
        <meshStandardMaterial color="#f1ede7" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Low-poly sofas for the lit interior: they only need to read as sofas through glass. */
function MiniSofa({ position, rotation = 0, color = "#d8ccb8", wood = "#4a2c1c" }: { position: [number, number, number]; rotation?: number; color?: string; wood?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[2.1, 0.1, 0.85]} radius={0.03} position={[0, 0.12, 0]}>
        <meshStandardMaterial color={wood} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[1.95, 0.28, 0.8]} radius={0.08} position={[0, 0.32, 0.03]}>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[2.0, 0.5, 0.22]} radius={0.09} position={[0, 0.62, -0.33]}>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.2, 0.42, 0.85]} radius={0.08} position={[s * 1.0, 0.45, 0]}>
          <meshStandardMaterial color={color} roughness={0.8} />
        </RoundedBox>
      ))}
    </group>
  );
}

function Interior() {
  const ceilingDots = useLit({ color: "#fff", emissive: "#ffe2b8", peak: 6, cue: LIGHT_CUES.interior, flicker: true });
  const pendant = useLit({ color: "#f3e2c4", emissive: "#ffcf8f", peak: 4, cue: LIGHT_CUES.interior + 0.3 });
  const l1 = useRef<THREE.PointLight>(null);
  const l2 = useRef<THREE.PointLight>(null);
  const l3 = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const v = lightLevel(LIGHT_CUES.interior, 1.2);
    if (l1.current) l1.current.intensity = 18 * v;
    if (l2.current) l2.current.intensity = 14 * v;
    if (l3.current) l3.current.intensity = 12 * v;
  });

  const dots: [number, number, number][] = [];
  for (let x = -3.6; x <= 3.2; x += 1.15) for (let z = -1.4; z >= -7.5; z -= 1.6) dots.push([x, 0, z]);

  return (
    <group>
      {/* room shell (inside faces only) */}
      <mesh position={[-0.3, 5.5, -4.8]}>
        <boxGeometry args={[8, 5.8, 8.4]} />
        <meshStandardMaterial color="#ddd3c4" side={THREE.BackSide} roughness={0.9} />
      </mesh>
      {/* polished floor */}
      <mesh position={[-0.3, 2.62, -4.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8.4]} />
        <meshStandardMaterial color="#d7cfc4" roughness={0.18} metalness={0.05} />
      </mesh>
      {/* mezzanine slab */}
      <mesh position={[-0.3, 5.83, -4.8]}>
        <boxGeometry args={[8, 0.6, 8.4]} />
        <meshStandardMaterial color="#e6ddd0" roughness={0.9} />
      </mesh>
      <mesh position={[-0.3, 6.14, -4.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8.4]} />
        <meshStandardMaterial color="#cbbfae" roughness={0.3} />
      </mesh>
      {/* recessed ceiling lights on both floors */}
      {[5.52, 8.38].map((y) =>
        dots.map(([x, , z], i) => (
          <mesh key={`${y}-${i}`} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 16]} />
            <primitive object={ceilingDots} attach="material" />
          </mesh>
        )),
      )}
      {/* pendants over the lounge */}
      {[-2.2, -1.6, -1.0].map((x, i) => (
        <group key={x} position={[x, 5.5, -2.4 - i * 0.3]}>
          <mesh position={[0, -0.45 - i * 0.15, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.9, 4]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          <mesh position={[0, -0.95 - i * 0.3, 0]}>
            <sphereGeometry args={[0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <primitive object={pendant} attach="material" />
          </mesh>
        </group>
      ))}
      {/* furniture */}
      <MiniSofa position={[-2.4, 2.62, -2.6]} color="#7a5040" />
      <MiniSofa position={[0.6, 2.62, -3.2]} rotation={-0.35} color="#d9cdb9" />
      <MiniSofa position={[2.4, 2.62, -6.2]} rotation={0.3} color="#8a5a3c" />
      <mesh position={[-0.9, 2.85, -2.2]}>
        <cylinderGeometry args={[0.55, 0.55, 0.06, 40]} />
        <meshStandardMaterial color="#3a3432" roughness={0.15} metalness={0.2} />
      </mesh>
      <MiniSofa position={[-1.6, 6.14, -3.5]} color="#e3d7c5" />
      <MiniSofa position={[1.8, 6.14, -4.0]} rotation={-0.25} color="#6e4a39" />
      <pointLight ref={l1} position={[-1.5, 5, -2.5]} color="#ffcf9a" distance={12} decay={2} />
      <pointLight ref={l2} position={[2, 5, -5]} color="#ffd8a8" distance={12} decay={2} />
      <pointLight ref={l3} position={[0, 7.9, -3.5]} color="#ffd8a8" distance={10} decay={2} />
    </group>
  );
}

function GlassFront() {
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#a8bcc0",
        roughness: 0.04,
        metalness: 0.15,
        transparent: true,
        opacity: 0.22,
        envMapIntensity: 1.6,
        clearcoat: 1,
      }),
    [],
  );
  const mullionXs = [-4.3, -2.3, -0.3, 1.7, 3.7];
  return (
    <group position={[0, 0, -0.58]}>
      <mesh position={[-0.3, 4.1, 0]} material={glass}>
        <planeGeometry args={[8, 2.8]} />
      </mesh>
      <mesh position={[-0.3, 7.27, 0]} material={glass}>
        <planeGeometry args={[8, 2.26]} />
      </mesh>
      {mullionXs.map((x) => (
        <group key={x}>
          <mesh position={[x, 4.1, 0.02]}>
            <boxGeometry args={[0.05, 2.8, 0.06]} />
            <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[x, 7.27, 0.02]}>
            <boxGeometry args={[0.05, 2.26, 0.06]} />
            <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Pillars() {
  return (
    <group>
      <mesh position={[-4.65, 5.5, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 5.8, 0.9]} />
        <meshStandardMaterial color={MAHOGANY} roughness={0.55} />
      </mesh>
      <mesh position={[4.05, 5.5, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 5.8, 0.9]} />
        <meshStandardMaterial color={MAHOGANY} roughness={0.55} />
      </mesh>
      {/* dark granite cladding on the right edge */}
      <mesh position={[4.72, 5.5, -0.45]} castShadow>
        <boxGeometry args={[0.65, 5.8, 0.5]} />
        <meshStandardMaterial color="#3d3a3a" roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

function Fascia() {
  const face = useLit({ color: "#f7f1e8", emissive: "#fff3e0", peak: 2.2, cue: LIGHT_CUES.fascia, flicker: true, toneMapped: false });
  return (
    <group>
      <mesh position={[-0.3, 5.83, -0.42]} castShadow>
        <boxGeometry args={[8, 0.62, 0.32]} />
        <meshStandardMaterial color={MAHOGANY} roughness={0.5} />
      </mesh>
      <Sign size={0.36} position={[-0.3, 5.83, -0.24]} face={face} letterSpacing={0.08}>
        BR LUXE FURNITURE
      </Sign>
    </group>
  );
}

function Canopy() {
  const face = useLit({ color: "#f7f1e8", emissive: "#fff6e8", peak: 2.6, cue: LIGHT_CUES.canopy + 0.35, flicker: true, toneMapped: false });
  const lamps = useLit({ color: "#fff", emissive: "#ffe6c2", peak: 10, cue: LIGHT_CUES.canopy, toneMapped: false });
  const spots = useRef<(THREE.SpotLight | null)[]>([]);
  const targets = useMemo(() => [-3.2, -0.3, 2.6].map((x) => {
    const o = new THREE.Object3D();
    o.position.set(x, 2.6, 0.4);
    return o;
  }), []);
  useFrame(() => {
    const v = lightLevel(LIGHT_CUES.canopy, 0.6);
    spots.current.forEach((s) => s && (s.intensity = 60 * v));
  });

  return (
    <group>
      <mesh position={[0, 9.0, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[10.4, 1.2, 1.6]} />
        <meshStandardMaterial color={MAHOGANY} roughness={0.45} />
      </mesh>
      {/* soffit */}
      <mesh position={[0, 8.39, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.4, 1.6]} />
        <meshStandardMaterial color={MAHOGANY_DARK} roughness={0.7} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-4.4 + i * 1.1, 8.38, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.06, 16]} />
          <primitive object={lamps} attach="material" />
        </mesh>
      ))}
      {targets.map((t, i) => (
        <group key={i}>
          <primitive object={t} />
          <spotLight
            ref={(el) => {
              spots.current[i] = el;
            }}
            position={[t.position.x, 8.3, 0.55]}
            target={t}
            angle={0.55}
            penumbra={0.85}
            color="#ffd9a6"
            distance={14}
            decay={2}
            castShadow={i === 1}
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0005}
          />
        </group>
      ))}
      <Sign size={0.66} position={[0, 9.0, 1.02]} face={face} letterSpacing={0.07}>
        BR LUXE FURNITURE
      </Sign>
    </group>
  );
}

function UpperFacade() {
  const W = 9.8,
    H = 6.8,
    cx = 0,
    cy = 13.1;
  const logo = { x: 0.8, y: 13.4, w: 4.9, h: 3.3 };
  const logoRect = {
    x0: (logo.x - logo.w / 2 + W / 2) / W,
    x1: (logo.x + logo.w / 2 + W / 2) / W,
    y0: (cy + H / 2 - (logo.y + logo.h / 2)) / H,
    y1: (cy + H / 2 - (logo.y - logo.h / 2)) / H,
  };
  const { map, emissive } = useMemo(() => makeJaliTextures(W / H, logoRect), []); // eslint-disable-line react-hooks/exhaustive-deps

  const screen = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map,
        emissiveMap: emissive,
        emissive: new THREE.Color("#ffc489"),
        emissiveIntensity: 0,
        roughness: 0.6,
        metalness: 0.05,
      }),
    [map, emissive],
  );
  useFrame(() => {
    screen.emissiveIntensity = 1.9 * lightLevel(LIGHT_CUES.jali, 1.6);
  });

  const face = useLit({ color: "#fbf6ee", emissive: "#fff6e6", peak: 3.2, cue: LIGHT_CUES.logo, flicker: true, toneMapped: false });
  const tag = useLit({ color: "#f3ebdf", emissive: "#fff1dc", peak: 1.6, cue: LIGHT_CUES.logo + 0.4, toneMapped: false });
  const cornice = useLit({ color: "#fff", emissive: "#ffe0b0", peak: 12, cue: LIGHT_CUES.cornice, toneMapped: false });

  // grazing washes from the cornice down the screen
  const washes = useRef<(THREE.SpotLight | null)[]>([]);
  const washTargets = useMemo(
    () =>
      [-3.6, -1.2, 1.2, 3.6].map((x) => {
        const o = new THREE.Object3D();
        o.position.set(x, 11, 0);
        return o;
      }),
    [],
  );
  useFrame(() => {
    const v = lightLevel(LIGHT_CUES.cornice, 0.8);
    washes.current.forEach((s) => s && (s.intensity = 40 * v));
  });

  return (
    <group>
      {/* structural back wall */}
      <mesh position={[0, 13.1, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 7.2, 0.5]} />
        <meshStandardMaterial color={MAHOGANY_DARK} roughness={0.7} />
      </mesh>
      {/* perforated screen */}
      <mesh position={[cx, cy, 0.12]} material={screen} receiveShadow>
        <planeGeometry args={[W, H]} />
      </mesh>
      {/* frame edges */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5.02, cy, -0.1]} castShadow>
          <boxGeometry args={[0.18, 7.2, 0.6]} />
          <meshStandardMaterial color={MAHOGANY} roughness={0.5} />
        </mesh>
      ))}
      {/* logo panel */}
      <RoundedBox args={[logo.w, logo.h, 0.22]} radius={0.03} position={[logo.x, logo.y, 0.24]} castShadow receiveShadow>
        <meshStandardMaterial color={MAHOGANY} roughness={0.45} />
      </RoundedBox>
      <group position={[logo.x, 0, 0.37]}>
        <Sign size={0.98} position={[0, 14.42, 0]} face={face} letterSpacing={0.12}>
          BR
        </Sign>
        <Sign size={0.86} position={[0, 13.52, 0]} face={face} letterSpacing={0.1}>
          LUXE
        </Sign>
        <Sign size={0.66} position={[0, 12.7, 0]} face={face} letterSpacing={0.06}>
          FURNITURE
        </Sign>
        <Text font={FONT_SEMI} fontSize={0.17} letterSpacing={0.14} anchorX="center" anchorY="middle" position={[0, 12.12, 0.02]}>
          IMPORTED ELEGANCE · TIMELESS COMFORT
          <primitive object={tag} attach="material" />
        </Text>
      </group>
      {/* cornice with downlights */}
      <mesh position={[0, 16.95, 0.0]} castShadow>
        <boxGeometry args={[10.6, 0.7, 1.3]} />
        <meshStandardMaterial color={MAHOGANY_DARK} roughness={0.5} />
      </mesh>
      <mesh position={[0, 17.32, -0.1]}>
        <boxGeometry args={[10.7, 0.06, 1.4]} />
        <meshStandardMaterial color="#1e1412" roughness={0.6} />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-4.85 + i * 0.745, 16.59, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.045, 12]} />
          <primitive object={cornice} attach="material" />
        </mesh>
      ))}
      {washTargets.map((t, i) => (
        <group key={i}>
          <primitive object={t} />
          <spotLight
            ref={(el) => {
              washes.current[i] = el;
            }}
            position={[t.position.x, 16.5, 0.8]}
            target={t}
            angle={0.42}
            penumbra={0.9}
            color="#ffd29b"
            distance={10}
            decay={2}
          />
        </group>
      ))}
    </group>
  );
}

/** The leaning brand board with category tiles, to the left of the stairs. */
function SideBoard() {
  const face = useLit({ color: "#f7f1e8", emissive: "#fff3e0", peak: 1.8, cue: LIGHT_CUES.fascia + 0.2, toneMapped: false });
  // the six categories legible on the real board
  const tiles = ["SOFAS", "BEDS", "MATTRESS", "DINING SETS", "OFFICE CHAIRS", "CENTRE TABLES"];
  return (
    <group position={[-8.1, 0, 2.4]} rotation={[0, 0.55, 0]}>
      <mesh position={[0, 5.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 5.6, 0.18]} />
        <meshStandardMaterial color={MAHOGANY} roughness={0.5} />
      </mesh>
      <group position={[0.2, 0, 0.1]}>
        <Sign size={0.62} position={[0, 7.4, 0]} face={face} letterSpacing={0.1}>
          BR
        </Sign>
        <Sign size={0.56} position={[0, 6.75, 0]} face={face} letterSpacing={0.08}>
          LUXE
        </Sign>
        <Sign size={0.44} position={[0, 6.15, 0]} face={face} letterSpacing={0.05}>
          FURNITURE
        </Sign>
      </group>
      {tiles.map((t, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <group key={t} position={[-1.05 + col * 1.9, 5.2 - row * 0.52, 0.1]}>
            <RoundedBox args={[1.55, 0.36, 0.06]} radius={0.02}>
              <meshStandardMaterial color="#f4efe7" roughness={0.6} emissive="#ffffff" emissiveIntensity={0.08} />
            </RoundedBox>
            <Text font={FONT_SEMI} fontSize={0.13} letterSpacing={0.06} color={MAHOGANY} anchorX="center" anchorY="middle" position={[0, 0, 0.035]}>
              {t}
            </Text>
          </group>
        );
      })}
      {/* legs */}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 1.3, -0.05]} castShadow>
          <boxGeometry args={[0.14, 2.6, 0.14]} />
          <meshStandardMaterial color="#2b1d19" />
        </mesh>
      ))}
    </group>
  );
}

function Neighbours() {
  const windows = useLit({ color: "#3a4650", emissive: "#a8c4d6", peak: 0.35, cue: 0, dur: 0.1 });
  return (
    <group>
      {/* left: glazed office block */}
      <group position={[-10.6, 0, -2.5]}>
        <mesh position={[0, 7.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 14.4, 6]} />
          <meshStandardMaterial color="#cfc6b6" roughness={0.85} />
        </mesh>
        {[3.2, 6.4, 9.6, 12.8].map((y) => (
          <mesh key={y} position={[0, y, 3.02]} material={windows}>
            <planeGeometry args={[10, 2.1]} />
          </mesh>
        ))}
        {[1.6, 4.8, 8, 11.2, 14.4].map((y) => (
          <mesh key={`b${y}`} position={[0, y, 3.06]}>
            <boxGeometry args={[10.6, 0.35, 0.1]} />
            <meshStandardMaterial color="#eae4d9" roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* right: lower ochre building */}
      <group position={[8.6, 0, -2]}>
        <mesh position={[0, 5.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 11.2, 5]} />
          <meshStandardMaterial color="#b9a066" roughness={0.9} />
        </mesh>
        {[3, 6, 9].map((y) => (
          <mesh key={y} position={[0.4, y, 2.52]} material={windows}>
            <planeGeometry args={[4.8, 1.3]} />
          </mesh>
        ))}
      </group>
      {/* behind */}
      <mesh position={[0, 8.5, -9]} receiveShadow>
        <boxGeometry args={[11, 17, 16]} />
        <meshStandardMaterial color="#2a1c18" roughness={0.9} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position }: { position: [number, number, number] }) {
  const glow = useLit({ color: "#fff", emissive: "#ffcf8a", peak: 8, cue: 0, dur: 0.1, toneMapped: false });
  const halo = useMemo(() => makeGlowTexture(), []);
  return (
    <group position={position}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 6.4, 10]} />
        <meshStandardMaterial color="#202224" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[-0.6, 6.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
        <meshStandardMaterial color="#202224" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[-1.15, 6.32, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.22]} />
        <primitive object={glow} attach="material" />
      </mesh>
      <sprite position={[-1.15, 6.25, 0]} scale={[2.4, 2.4, 1]}>
        <spriteMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.6} />
      </sprite>
      <pointLight position={[-1.15, 6.0, 0]} color="#ffc27a" intensity={40} distance={16} decay={2} />
    </group>
  );
}

export function Storefront() {
  return (
    <group>
      <Stairs />
      <Plinth />
      <Interior />
      <GlassFront />
      <Pillars />
      <Fascia />
      <Canopy />
      <UpperFacade />
      <SideBoard />
      <Neighbours />
      <StreetLamp position={[7.2, 0, 7.5]} />
    </group>
  );
}
