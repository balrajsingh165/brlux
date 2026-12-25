---
name: gsap-motion
description: Scroll and motion choreography for this repo — when to use GSAP ScrollTrigger vs motion/react, Lenis integration, easing vocabulary, pinning, scrubbing and reduced-motion rules. Use before adding or changing any scroll-driven or entrance animation in a section.
---

# Motion in BR Luxe

Two libraries, with clear jobs:

| Use | Library | Why |
|---|---|---|
| Long scrubbed timelines tied to a pinned section (Hero, Manifesto, Rooms horizontal scroll) | **GSAP ScrollTrigger** via `useGSAP` | Exact progress positions, labels, scrub smoothing |
| Component physics: tilt, hover, springs, mount/unmount, layout | **motion/react** | Springs feel physical; `AnimatePresence` handles exit |
| Text splitting | GSAP `SplitText` (free since 3.13) | Masked line/word reveals |

Never animate the same property of the same element with both. When GSAP needs a transform on an element that also has a hover transform, wrap it and give each its own element.

## Lenis

- Lenis is created in `SmoothScroll.tsx`, driven by `gsap.ticker`, and exposed as `window.__lenis`.
- ScrollTrigger reads Lenis' scroll through `lenis.on("scroll", ScrollTrigger.update)`. Don't add a second scroller proxy.
- Scrollable overlays (chat, menus) need `data-lenis-prevent`.
- Programmatic scroll goes through `lenis.scrollTo`, as in the nav links, never `window.scrollTo`.

## Feel

- **Easing:** `expo.out` for reveals, `power3.out` for UI, `none` for scrubbed timelines (scrub does the smoothing). motion springs: stiffness 120–260, damping 18–28.
- **Durations:** 0.6–1.2 s for reveals, ≤0.35 s for UI feedback.
- **Real, not literal.** Prefer masked reveals, depth (scale, blur, darkening) and inertia over things flying in from the side. Objects should behave as if they had weight: cards stack and tip, images settle from 1.2 to 1.
- **One hero motion per viewport.** If a 3D canvas is moving, the DOM around it stays calm.

## Patterns

```tsx
useGSAP(() => {
  const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 } });
  tl.to("[data-a]", { autoAlpha: 0 }, 0.05).fromTo("[data-b]", { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.22);
}, { scope: root });
```

```tsx
const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
const y = useSpring(useTransform(scrollYProgress, [0, 1], [60, -60]), { stiffness: 120, damping: 24 });
```

## Rules

- Use `autoAlpha`, not `opacity`, so hidden things are also `visibility: hidden` and can't be focused.
- Every section must read correctly with `prefers-reduced-motion`: set final states and skip scrubs (`usePrefersReducedMotion` in `src/lib/hooks.ts`; motion's `useReducedMotion`).
- Don't read layout (`getBoundingClientRect`) inside a scrub callback. Cache it in `onRefresh`.
- After changing section heights, call `ScrollTrigger.refresh()` once the fonts and images have loaded (the preloader already waits for both).
