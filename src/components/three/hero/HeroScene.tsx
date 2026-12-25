"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { photos } from "@/content/site";
import { app, heroState, pointer } from "@/lib/store";

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec2 uImg0;
  uniform vec2 uImg1;
  uniform vec2 uRes;
  uniform float uP;
  uniform float uIntro;
  uniform float uTime;
  uniform float uVel;
  uniform vec2 uMouse;
  uniform float uDpr;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; }
    return s;
  }
  float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

  // Rounded box SDF with per-corner radii (tr, br, tl, bl). p is relative to the box centre, y up.
  float sdRoundBox(vec2 p, vec2 b, vec4 r) {
    r.xy = (p.x > 0.0) ? r.xy : r.zw;
    r.x = (p.y > 0.0) ? r.x : r.y;
    vec2 q = abs(p) - b + r.x;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
  }

  // Map a screen point (st: 0..1 from top-left) onto an image, "cover" fitted, magnified about a focus.
  vec2 cover(vec2 st, float sa, vec2 img, vec2 focus, float scale) {
    float ia = img.x / img.y;
    vec2 view = sa > ia ? vec2(1.0, ia / sa) : vec2(sa / ia, 1.0);
    view /= scale;
    vec2 c = clamp(focus, view * 0.5, 1.0 - view * 0.5);
    return c + (st - 0.5) * view;
  }

  vec3 sampleRGB(sampler2D t, vec2 uv, vec2 dir, float ca) {
    vec2 f = vec2(uv.x, 1.0 - uv.y);
    vec2 o = dir * ca;
    return vec3(texture2D(t, f + o).r, texture2D(t, f).g, texture2D(t, f - o).b);
  }

  void main() {
    vec2 px = vUv * uRes;                 // pixels, origin bottom-left
    vec2 st = vec2(vUv.x, 1.0 - vUv.y);   // 0..1 from top-left
    float intro = ease(clamp(uIntro, 0.0, 1.0));

    // ---- timeline -------------------------------------------------------
    float expand = ease(smoothstep(0.0, 0.34, uP));
    float zoom = ease(smoothstep(0.2, 0.6, uP));
    float cross = smoothstep(0.5, 0.62, uP);
    float push = smoothstep(0.5, 1.0, uP);

    // ---- the arch window -------------------------------------------------
    bool portrait = uRes.x < uRes.y;
    float h0 = portrait ? min(uRes.y * 0.44, uRes.x * 0.7 / 0.7) : uRes.y * 0.64;
    float w0 = h0 * 0.7;
    vec2 c0 = vec2(uRes.x * 0.5, uRes.y * (portrait ? 0.5 : 0.47));
    vec2 size = mix(vec2(w0, h0) * mix(0.94, 1.0, intro), uRes + 4.0 * uDpr, expand);
    vec2 centre = mix(c0, uRes * 0.5, expand);
    float rTop = mix(w0 * 0.5, 0.0, expand);
    float rBot = mix(3.0 * uDpr, 0.0, expand);
    float d = sdRoundBox(px - centre, size * 0.5, vec4(rTop, rBot, rTop, rBot));
    float mask = 1.0 - smoothstep(-uDpr, uDpr, d);
    // the intro reveals the window from the bottom up
    float revealY = centre.y - size.y * 0.5 + size.y * 1.05 * intro;
    mask *= 1.0 - smoothstep(revealY - 2.0, revealY + 2.0, px.y);
    if (mask <= 0.001 && d > 2.0 * uDpr) {
      // thin brass hairline just outside the window before it opens
      float line = (1.0 - smoothstep(0.0, 1.2 * uDpr, abs(d - 9.0 * uDpr))) * (1.0 - expand) * intro * 0.55;
      gl_FragColor = vec4(vec3(0.76, 0.6, 0.36) * line, line);
      return;
    }

    // picture coordinates follow the window, so the whole building fits it before it opens
    vec2 bst = (px - (centre - size * 0.5)) / size;
    bst.y = 1.0 - bst.y;
    float ba = size.x / size.y;

    // ---- lens: a touch of barrel distortion while moving through the glass
    vec2 q = bst - 0.5;
    float k = 0.12 * sin(zoom * 3.14159) + 0.05 * cross * (1.0 - cross) * 4.0;
    vec2 lst = 0.5 + q * (1.0 + k * dot(q, q));

    // parallax: lower parts of the frame are nearer, so they move more
    float depth = 0.35 + 0.65 * lst.y;
    vec2 par = uMouse * vec2(-0.012, 0.008) * depth;

    // ---- outside: the storefront, zooming toward the glass
    float s0 = mix(1.15, 1.0, intro) * mix(1.0, 2.15, zoom);
    vec2 f0 = mix(vec2(0.5, 0.5), vec2(0.585, 0.63), zoom);
    vec2 uv0 = cover(lst + par / s0, ba, uImg0, f0, s0);

    // ---- inside: the showroom floor, settling from close up
    float s1 = mix(1.45, 1.0, ease(push)) * 1.04;
    vec2 f1 = mix(vec2(0.5, 0.6), vec2(0.48, 0.52), push);
    vec2 uv1 = cover(lst + par * 1.4 / s1, ba, uImg1, f1, s1);

    float ca = 0.00025 + min(abs(uVel), 1.0) * 0.0018 + sin(zoom * 3.14159) * 0.0008;
    vec3 a = sampleRGB(uTex0, uv0, q, ca);
    vec3 b = sampleRGB(uTex1, uv1, q, ca);

    // organic dissolve from the centre outwards, as if stepping through the doorway
    float n = fbm(st * 3.2 + vec2(0.0, uTime * 0.03));
    float edge = cross * 1.7 - length(q) * 0.9 - n * 0.45;
    float m = smoothstep(0.0, 0.1, edge);
    vec3 col = mix(a, b, m);

    // exposure adapting as you walk in from daylight
    float flash = exp(-pow((uP - 0.56) / 0.035, 2.0));
    col += vec3(1.0, 0.88, 0.7) * flash * 0.22;
    col = mix(col, col * vec3(1.03, 0.99, 0.94), 0.35); // warm grade

    // gentle filmic curve
    col = clamp(col, 0.0, 1.0);
    col = mix(col, col * col * (3.0 - 2.0 * col), 0.1);

    // soft warm light leak drifting in the top corner
    float leak = smoothstep(0.75, 0.0, length((st - vec2(1.05, -0.1)) * vec2(1.0, 1.4)));
    col += vec3(1.0, 0.7, 0.4) * leak * (0.06 + 0.03 * sin(uTime * 0.4)) * (0.4 + 0.6 * expand);

    // vignette grows as the window fills the screen
    float vig = smoothstep(1.15, 0.25, length(q * vec2(uRes.x / uRes.y, 1.0)));
    col *= mix(1.0, mix(0.68, 1.0, vig), 0.3 + 0.7 * expand);

    // fade up from black on intro
    col *= mix(0.0, 1.0, smoothstep(0.0, 0.7, uIntro));

    // grain, re-seeded every frame
    float g = hash(px / uDpr + fract(uTime * 7.0) * 100.0) - 0.5;
    col += g * 0.03;

    gl_FragColor = vec4(col, mask);
  }
`;

function Screen() {
  const [t0, t1] = useTexture([photos.storefront.src, photos.floor.src]);
  const { gl, size, viewport } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const mouse = useRef(new THREE.Vector2());
  const vel = useRef(0);
  const started = useRef<number | null>(null);

  useMemo(() => {
    for (const t of [t0, t1]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      t.generateMipmaps = true;
      t.needsUpdate = true;
    }
  }, [t0, t1, gl]);

  const uniforms = useMemo(
    () => ({
      uTex0: { value: t0 },
      uTex1: { value: t1 },
      uImg0: { value: new THREE.Vector2(photos.storefront.w, photos.storefront.h) },
      uImg1: { value: new THREE.Vector2(photos.floor.w, photos.floor.h) },
      uRes: { value: new THREE.Vector2() },
      uP: { value: 0 },
      uIntro: { value: 0 },
      uTime: { value: 0 },
      uVel: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uDpr: { value: 1 },
    }),
    [t0, t1],
  );

  useEffect(() => {
    gl.initTexture(t0);
    gl.initTexture(t1);
    // two frames later everything is on the GPU and compiled
    requestAnimationFrame(() => requestAnimationFrame(() => app.set({ ready: true })));
  }, [gl, t0, t1]);

  useFrame((state, dt) => {
    const m = mat.current;
    if (!m) return;
    const u = m.uniforms;
    u.uRes.value.set(size.width * viewport.dpr, size.height * viewport.dpr);
    u.uDpr.value = viewport.dpr;
    u.uTime.value = state.clock.elapsedTime;
    u.uP.value = THREE.MathUtils.damp(u.uP.value, heroState.p, 9, dt);
    vel.current = THREE.MathUtils.damp(vel.current, heroState.vel, 5, dt);
    u.uVel.value = vel.current;
    mouse.current.x = THREE.MathUtils.damp(mouse.current.x, pointer.x, 3, dt);
    mouse.current.y = THREE.MathUtils.damp(mouse.current.y, pointer.y, 3, dt);
    u.uMouse.value.copy(mouse.current);
    const s = app.get().introStartedAt;
    if (s != null) {
      if (started.current == null) started.current = s;
      u.uIntro.value = Math.min(1, (performance.now() - s) / 1900);
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthTest={false} depthWrite={false} />
    </mesh>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      orthographic
      camera={{ position: [0, 0, 1] }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <Screen />
      </Suspense>
    </Canvas>
  );
}
