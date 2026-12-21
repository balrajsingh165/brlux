"use client";

import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { makeFabricBump, makeMarbleTexture, makeWoodTexture } from "../textures";
import { scroll } from "@/lib/store";

type Slots = RefObject<(HTMLElement | null)[]>;

function useSampleMaterials() {
  return useMemo(() => {
    const marble = new THREE.MeshPhysicalMaterial({ map: makeMarbleTexture(), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
    const brassBump = makeFabricBump("velvet"); // fine streaks read as brushing on metal
    brassBump.repeat.set(1, 8);
    const brass = new THREE.MeshPhysicalMaterial({ color: "#c79d5a", metalness: 1, roughness: 0.3, bumpMap: brassBump, bumpScale: 0.6 });
    const walnut = new THREE.MeshPhysicalMaterial({ map: makeWoodTexture(13), color: "#7a4a2e", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2 });
    const boucle = new THREE.MeshPhysicalMaterial({ color: "#e6ddcf", roughness: 1, sheen: 1, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.6, bumpMap: makeFabricBump("boucle"), bumpScale: 4 });
    return [marble, brass, walnut, boucle];
  }, []);
}

/** Each sample sits on top of its DOM slot; reading rects every frame keeps them aligned through any layout. */
function Samples({ slots }: { slots: Slots }) {
  const mats = useSampleMaterials();
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const hover = useRef<number | null>(null);
  const { gl, viewport, camera, size } = useThree();
  const tilt = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    const canvasRect = gl.domElement.getBoundingClientRect();
    const vp = viewport.getCurrentViewport(camera, [0, 0, 0]);
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, scroll.pointer.y * 0.4, 3, dt);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, scroll.pointer.x * 0.6, 3, dt);

    slots.current?.forEach((el, i) => {
      const m = meshes.current[i];
      if (!el || !m) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - canvasRect.left;
      const cy = r.top + r.height / 2 - canvasRect.top;
      m.position.x = (cx / size.width - 0.5) * vp.width;
      m.position.y = -(cy / size.height - 0.5) * vp.height + Math.sin(state.clock.elapsedTime * 0.9 + i * 1.7) * 0.06;
      const base = ((r.width / size.width) * vp.width) / 2.6;
      const s = THREE.MathUtils.damp(m.scale.x, base * (hover.current === i ? 1.12 : 1), 6, dt);
      m.scale.setScalar(s);
      m.rotation.y += dt * (0.18 + i * 0.03);
      m.rotation.x = tilt.current.x + 0.2;
      m.rotation.z = tilt.current.y * 0.3;
    });
  });

  return (
    <>
      {mats.map((mat, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          material={mat}
          onPointerOver={() => (hover.current = i)}
          onPointerOut={() => hover.current === i && (hover.current = null)}
        >
          {i === 1 ? <torusKnotGeometry args={[0.62, 0.22, 220, 32, 2, 3]} /> : i === 2 ? <capsuleGeometry args={[0.55, 0.6, 12, 48]} /> : <sphereGeometry args={[1, 96, 96]} />}
        </mesh>
      ))}
    </>
  );
}

export default function MaterialsScene({ slots, active, eventSource }: { slots: Slots; active: boolean; eventSource: RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 10], fov: 30 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#fff1dc" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} color="#fff0db" position={[0, 6, 4]} rotation-x={Math.PI / 2.4} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffbf80" position={[-6, 0, 3]} rotation-y={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={1} color="#a9b8ff" position={[6, 0, -3]} rotation-y={-Math.PI / 2} scale={[6, 6, 1]} />
      </Environment>
      <Samples slots={slots} />
    </Canvas>
  );
}
