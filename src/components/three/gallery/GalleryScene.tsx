"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { gallery } from "@/content/site";
import { scroll } from "@/lib/store";

const vertex = /* glsl */ `
  uniform float uCurve;
  uniform float uVel;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    float x = world.x;
    world.z -= x * x * uCurve;              // wrap onto a shallow cylinder
    world.y += sin(uv.x * 3.14159) * uVel * 0.22; // bow with scroll speed
    vEdge = clamp(abs(x) / 7.5, 0.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uFocus;
  uniform float uVel;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vec2 uv = (vUv - 0.5) * (1.0 - 0.07 * (1.0 - uFocus)) + 0.5;
    float s = uVel * 0.01;
    vec3 c = vec3(
      texture2D(uTex, uv + vec2(s, 0.0)).r,
      texture2D(uTex, uv).g,
      texture2D(uTex, uv - vec2(s, 0.0)).b
    );
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(vec3(lum) * vec3(1.03, 0.96, 0.88), c, 0.35 + 0.65 * uFocus);
    c *= mix(1.0, 0.35, vEdge * vEdge);
    // wipe-in from the bottom as the section arrives
    float wipe = smoothstep(uReveal - 0.08, uReveal, 1.0 - vUv.y);
    gl_FragColor = vec4(c, 1.0 - wipe);
    #include <colorspace_fragment>
  }
`;

const H = 2.7;
const GAP = 0.55;

function Ribbon({ onActive }: { onActive: (i: number) => void }) {
  const textures = useTexture(gallery.map((g) => g.src));
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const active = useRef(-1);
  const vel = useRef(0);
  const hovered = useRef<number | null>(null);

  const layout = useMemo(() => {
    let x = 0;
    return gallery.map((g) => {
      const w = H * (g.w / g.h);
      const cx = x + w / 2;
      x += w + GAP;
      return { w, cx };
    });
  }, []);
  const total = layout[layout.length - 1].cx;

  const materials = useMemo(
    () =>
      textures.map((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          uniforms: {
            uTex: { value: t },
            uCurve: { value: 0.035 },
            uVel: { value: 0 },
            uFocus: { value: 0 },
            uReveal: { value: 0 },
          },
        });
      }),
    [textures],
  );

  useFrame((_, dt) => {
    if (!group.current) return;
    const p = scroll.gallery;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, -p * total, 5, dt);
    vel.current = THREE.MathUtils.damp(vel.current, THREE.MathUtils.clamp(scroll.galleryVelocity / 1600, -1.5, 1.5), 4, dt);

    let best = 0,
      bestD = Infinity;
    const reveal = THREE.MathUtils.clamp(p * 12 + 0.15, 0, 1.1);
    layout.forEach((l, i) => {
      const wx = l.cx + group.current!.position.x;
      const d = Math.abs(wx);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
      const m = materials[i];
      const focusTarget = hovered.current === i ? 1 : Math.max(0, 1 - d / (viewport.width * 0.28));
      m.uniforms.uFocus.value = THREE.MathUtils.damp(m.uniforms.uFocus.value, focusTarget, 6, dt);
      m.uniforms.uVel.value = vel.current;
      m.uniforms.uReveal.value = reveal;
    });
    if (best !== active.current) {
      active.current = best;
      onActive(best);
    }
  });

  return (
    <group ref={group}>
      {layout.map((l, i) => (
        <mesh
          key={i}
          position={[l.cx, 0.15, 0]}
          material={materials[i]}
          onPointerOver={() => (hovered.current = i)}
          onPointerOut={() => hovered.current === i && (hovered.current = null)}
        >
          <planeGeometry args={[l.w, H, 48, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export default function GalleryScene({ active, onActive }: { active: boolean; onActive: (i: number) => void }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Ribbon onActive={onActive} />
    </Canvas>
  );
}
