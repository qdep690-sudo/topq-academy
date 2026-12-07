/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Scene 01: the brand reveal (React Three Fiber)
 *
 *  - Dust: instanced points drifting through fog; they stream past the
 *    camera as the visitor scrolls.
 *  - LightTrail: an orange light streaks through the space and *draws* the
 *    mark: it lands on the q, traces the bowl, runs up the stem and fires out
 *    of the arrow tip as a flare. A point light rides with it.
 *  - Mark: the TOPq Academy mark as real geometry (clearcoat tile, torus bowl, stem,
 *    extruded arrow), each part driven by the intro timeline.
 *  - Welcome (optional): "WELCOME TO TOPq ACADEMY" as extruded Poppins letters
 *    that flip up from their baseline, then recede into depth. The hero shows
 *    its HTML copy immediately (LCP), so the line plays after the mark, in an
 *    area the hero reserves for it (anchors.title; null = no room, not drawn).
 *  - CameraRig: opening dolly, pointer parallax, and the scroll fly-through
 *    into the bowl of the q.
 *
 * All motion reads plain numbers from brandState (written by GSAP), so nothing
 * here re-renders React per frame. The DOM decides where the logo and the
 * welcome line sit (anchors), so the 3D always lines up with the HTML copy.
 */

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, RoundedBox, Trail } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { FontLoader, type Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { brandState } from './brandState';

/* ------------------------------------------------------------------ */
/* Screen ↔ world mapping (camera at rest: z = REST_Z looking down -z)  */
/* ------------------------------------------------------------------ */

const FOV = 35;
const REST_Z = 10;
const VIS_H = 2 * REST_Z * Math.tan(((FOV * Math.PI) / 180) / 2);

const toWorld = (px: number, py: number, out: THREE.Vector3) => {
  const { w, h } = brandState.canvas;
  const visW = (VIS_H * w) / h;
  return out.set((px / w - 0.5) * visW, (0.5 - py / h) * VIS_H, 0);
};
const pxToWorld = (len: number) => (len / brandState.canvas.h) * VIS_H;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Positions shared between the mark, the trail and the camera. */
const world = {
  logo: new THREE.Vector3(0, 1.6, 0),
  scale: 0.5,
  spin: new THREE.Matrix4(),
  bowl: new THREE.Vector3(0, 1.6, 0.2),
};

/* ------------------------------------------------------------------ */
/* The TOPq Academy mark (tile = 2 units; SVG units × 0.02)                    */
/* ------------------------------------------------------------------ */

const S = 0.02;
const FRONT = 0.21;
const BOWL = { x: (43 - 50) * S, y: (50 - 57) * S, r: 18.5 * S, tube: 6 * S };
const STEM = { x: (67 - 50) * S, w: 12 * S, h: 57 * S, bottom: (50 - 88) * S };
const APEX = new THREE.Vector3((67.5 - 50) * S, (50 - 10) * S, FRONT);

const tileMat = new THREE.MeshPhysicalMaterial({
  color: '#141210',
  metalness: 0.55,
  roughness: 0.3,
  clearcoat: 1,
  clearcoatRoughness: 0.22,
});
const orangeMat = new THREE.MeshStandardMaterial({
  color: '#ff6a13',
  emissive: '#ff5200',
  emissiveIntensity: 1.25,
  roughness: 0.32,
  metalness: 0.2,
});

function Mark() {
  const group = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const bowl = useRef<THREE.Mesh>(null!);
  const stem = useRef<THREE.Group>(null!);
  const arrow = useRef<THREE.Mesh>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const arc = useRef(-1);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const from = useMemo(() => new THREE.Vector3(), []);
  const to = useMemo(() => new THREE.Vector3(), []);

  const arrowGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo((67.5 - 50) * S, (50 - 10) * S);
    shape.lineTo((84 - 50) * S, (50 - 34) * S);
    shape.lineTo((51 - 50) * S, (50 - 34) * S);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3 });
  }, []);
  useEffect(() => () => arrowGeo.dispose(), [arrowGeo]);

  useFrame((state) => {
    const I = brandState.intro;
    const a0 = brandState.anchors.introLogo;
    const a1 = brandState.anchors.logo;
    if (a0 && a1) {
      // centre stage during the welcome, then glide up to its place above the headline
      const k = smooth(clamp01(I.settle));
      toWorld(a0.x, a0.y, from);
      toWorld(a1.x, a1.y, to);
      world.logo.lerpVectors(from, to, k);
      world.scale = lerp(pxToWorld(a0.w), pxToWorld(a1.w), k) / 2;
    }
    const g = group.current;
    g.position.copy(world.logo);
    g.scale.setScalar(world.scale);

    const t = state.clock.elapsedTime;
    const p = brandState.pointer;
    const sp = spin.current;
    // the tile turns in from edge-on, then idles and leans toward the pointer
    sp.rotation.y = (1 - I.tile) * -1.9 + Math.sin(t * 0.55) * 0.07 * I.tile + p.x * 0.24;
    sp.rotation.x = -p.y * 0.16 + Math.sin(t * 0.45) * 0.035;
    sp.scale.setScalar(0.35 + 0.65 * I.tile);
    sp.visible = I.tile > 0.001;

    // the bowl is drawn by the light trail
    const want = Math.max(0.0001, clamp01(I.bowl)) * Math.PI * 2;
    if (Math.abs(want - arc.current) > 0.004) {
      bowl.current.geometry.dispose();
      bowl.current.geometry = new THREE.TorusGeometry(BOWL.r, BOWL.tube, 20, 72, want);
      arc.current = want;
    }
    bowl.current.visible = I.bowl > 0.001;

    stem.current.scale.y = Math.max(0.0001, I.stem);
    stem.current.visible = I.stem > 0.001;

    arrow.current.visible = I.arrow > 0.001;
    arrow.current.position.y = (1 - I.arrow) * -0.55;

    const b = I.burst;
    ring.current.scale.setScalar(1 + b * 1.7);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = b > 0 && b < 1 ? (1 - b) * 0.9 : 0;

    // world-space handles for the trail and the camera
    sp.updateWorldMatrix(true, false);
    world.spin.copy(sp.matrixWorld);
    world.bowl.copy(tmp.set(BOWL.x, BOWL.y, FRONT).applyMatrix4(world.spin));
  });

  return (
    <group ref={group}>
      <group ref={spin}>
        <RoundedBox args={[2, 2, 0.42]} radius={0.36} smoothness={6} material={tileMat} />
        <mesh ref={bowl} position={[BOWL.x, BOWL.y, FRONT]} rotation={[0, 0, Math.PI / 2]} material={orangeMat}>
          <torusGeometry args={[BOWL.r, BOWL.tube, 20, 72, 0.0001]} />
        </mesh>
        <group ref={stem} position={[STEM.x, STEM.bottom, FRONT]}>
          <mesh position={[0, STEM.h / 2, 0]} material={orangeMat}>
            <boxGeometry args={[STEM.w, STEM.h, 0.24]} />
          </mesh>
        </group>
        <mesh ref={arrow} geometry={arrowGeo} position={[0, 0, FRONT - 0.12]} material={orangeMat} />
      </group>
      <mesh ref={ring}>
        <torusGeometry args={[1.5, 0.014, 8, 128]} />
        <meshBasicMaterial color="#ffb070" transparent opacity={0} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The light trail that draws the mark                                 */
/* ------------------------------------------------------------------ */

function LightTrail() {
  const head = useRef<THREE.Mesh>(null!);
  const line = useRef<React.ComponentRef<typeof Trail>>(null);
  const light = useRef<THREE.PointLight>(null!);
  const v = useMemo(() => new THREE.Vector3(), []);
  const pts = useMemo(() => [0, 1, 2, 3, 4].map(() => new THREE.Vector3()), []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), [pts]);

  useFrame(() => {
    const I = brandState.intro;
    const L = world.logo;
    const s = world.scale;
    // bowl top (where the trail lands) in world space
    const land = v.set(BOWL.x, BOWL.y + BOWL.r, FRONT + 0.05).applyMatrix4(world.spin);

    let alive = true;
    if (I.trail < 1) {
      // sweep in from the far left, under the logo, and land on the q
      pts[0].set(L.x - 9, L.y - 4.5, -9);
      pts[1].set(L.x - 4.5, L.y + 1.8 * (1 + s), -4);
      pts[2].set(L.x + 2.6, L.y - 2.2, -1.2);
      pts[3].set(L.x + 1.6 * s + 0.6, L.y + 1.4 * s, 1.4);
      pts[4].copy(land);
      curve.getPointAt(clamp01(I.trail), head.current.position);
    } else if (I.stem <= 0) {
      // trace the bowl as it is drawn
      const ang = Math.PI / 2 + clamp01(I.bowl) * Math.PI * 2;
      head.current.position.set(BOWL.x + Math.cos(ang) * BOWL.r, BOWL.y + Math.sin(ang) * BOWL.r, FRONT + 0.14).applyMatrix4(world.spin);
    } else if (I.arrow <= 0) {
      // run up the stem
      head.current.position
        .set(STEM.x, STEM.bottom + STEM.h * clamp01(I.stem), FRONT + 0.14)
        .applyMatrix4(world.spin);
    } else {
      // fire out of the arrow tip like a flare, then go
      head.current.position.copy(APEX).setY(APEX.y + I.arrow * 3.2).applyMatrix4(world.spin);
      alive = I.arrow < 1;
    }
    const on = I.trail > 0 && alive;
    head.current.scale.setScalar(on ? 1 : 0.0001);
    // hide the trail line before it starts and once the flare has fired
    const ln = line.current as unknown as { isMesh?: boolean; visible?: boolean; setDrawRange?: (a: number, b: number) => void } | null;
    if (ln?.isMesh) ln.visible = on;
    else ln?.setDrawRange?.(0, on ? Infinity : 0);
    light.current.position.copy(head.current.position);
    light.current.intensity = on ? 6 : 0;
  });

  return (
    <>
      <Trail ref={line} width={2.6} length={8} decay={1.1} color="#ff7a1f" attenuation={(w) => w * w}>
        <mesh ref={head}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#fff1dc" toneMapped={false} />
        </mesh>
      </Trail>
      <pointLight ref={light} color="#ff7a1f" distance={3.5} decay={2} intensity={0} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* WELCOME TO TOPq ACADEMY                                             */
/* ------------------------------------------------------------------ */

const WELCOME = 'WELCOME TO TOPq ACADEMY';
const WELCOME_FONT = '/fonts/poppins-bold.typeface.json';

function Welcome() {
  const font = useLoader(FontLoader, WELCOME_FONT) as Font;
  const group = useRef<THREE.Group>(null!);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const layout = useMemo(() => {
    const data = font.data as unknown as { resolution: number; glyphs: Record<string, { ha: number }> };
    const res = data.resolution || 1000;
    let x = 0;
    const accentFrom = WELCOME.indexOf('TOPq');
    const letters: { geo: THREE.BufferGeometry | null; x: number; mat: THREE.MeshStandardMaterial }[] = [];
    for (let i = 0; i < WELCOME.length; i++) {
      const ch = WELCOME[i];
      const adv = ((data.glyphs[ch]?.ha ?? 300) / res) * 1 + 0.07; // a touch of tracking
      const accent = i >= accentFrom && i < accentFrom + 4;
      const geo =
        ch === ' '
          ? null
          : new TextGeometry(ch, { font, size: 1, depth: 0.2, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 2 });
      const mat = accent
        ? new THREE.MeshStandardMaterial({ color: '#ff6a13', emissive: '#ff4d00', emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2, transparent: true })
        : new THREE.MeshStandardMaterial({ color: '#e9e2d8', roughness: 0.42, metalness: 0.45, transparent: true });
      letters.push({ geo, x, mat });
      x += adv;
    }
    return { letters, width: x - 0.07 };
  }, [font]);

  useEffect(
    () => () => {
      layout.letters.forEach((l) => {
        l.geo?.dispose();
        l.mat.dispose();
      });
    },
    [layout]
  );

  useFrame(() => {
    const I = brandState.intro;
    const a = brandState.anchors.title;
    const g = group.current;
    if (!a) {
      // no dedicated area on this screen (anchors.title = null): never drawn
      g.visible = false;
      return;
    }
    const out = I.welcomeOut;
    toWorld(a.x, a.y, tmp);
    const scale = pxToWorld(a.w) / layout.width;
    g.scale.setScalar(scale);
    g.position.set(tmp.x - (layout.width * scale) / 2, tmp.y - 0.36 * scale + out * 0.9, -out * 4);
    g.visible = I.welcome > 0 && out < 1;

    const n = layout.letters.length;
    layout.letters.forEach((l, i) => {
      const m = refs.current[i];
      if (!m) return;
      const start = (i / n) * 0.5;
      const t = smooth(clamp01((I.welcome - start) / 0.5));
      m.rotation.x = (1 - t) * -1.35; // flips up from its baseline
      m.position.set(l.x, (1 - t) * -0.35, (1 - t) * 0.4);
      l.mat.opacity = t * (1 - out);
    });
  });

  return (
    <group ref={group}>
      {layout.letters.map((l, i) =>
        l.geo ? (
          <mesh
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            geometry={l.geo}
            material={l.mat}
          />
        ) : null
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Dust / data particles                                               */
/* ------------------------------------------------------------------ */

function Dust({ count }: { count: number }) {
  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = -26 + Math.random() * 34;
      const warm = Math.random() < 0.16;
      col[i * 3] = warm ? 1 : 0.78;
      col[i * 3 + 1] = warm ? 0.5 : 0.75;
      col[i * 3 + 2] = warm ? 0.16 : 0.7;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));

    // soft round sprite
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    const m = new THREE.PointsMaterial({
      size: 0.07,
      map: new THREE.CanvasTexture(c),
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    return { geo: g, mat: m };
  }, [count]);

  useEffect(
    () => () => {
      geo.dispose();
      mat.map?.dispose();
      mat.dispose();
    },
    [geo, mat]
  );

  useFrame((_, dt) => {
    const arr = geo.attributes.position.array as Float32Array;
    const s = brandState.scroll;
    const speed = (0.35 + s * s * 30) * Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      const k = i * 3 + 2;
      arr[k] += speed;
      if (arr[k] > 9) {
        arr[k] = -26;
        arr[i * 3] = (Math.random() - 0.5) * 28;
        arr[i * 3 + 1] = (Math.random() - 0.5) * 16;
      }
    }
    geo.attributes.position.needsUpdate = true;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Backdrop: night sky with a warm horizon, far behind everything       */
/* ------------------------------------------------------------------ */

function Backdrop() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#060504');
    g.addColorStop(0.62, '#0c0907');
    g.addColorStop(0.86, '#2a1407');
    g.addColorStop(1, '#5a2508');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[0, 0, -30]}>
      <planeGeometry args={[120, 60]} />
      <meshBasicMaterial map={tex} fog={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

function CameraRig() {
  const { camera } = useThree();
  const eased = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const lean = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 5);
    eased.current += (brandState.scroll - eased.current) * k;
    const p = brandState.pointer;
    lean.current.x += (p.x - lean.current.x) * k * 0.6;
    lean.current.y += (p.y - lean.current.y) * k * 0.6;

    const I = brandState.intro;
    const s = eased.current;
    // 1) once the copy has faded (s ≈ 0.14), re-centre on the mark, 2) dolly through the bowl (passes it at s ≈ 0.73)
    const aim = smooth(clamp01((s - 0.14) / 0.24));
    const d = clamp01((s - 0.2) / 0.6);
    const dolly = d * d;
    const restZ = REST_Z + (1 - I.camera) * 5.5;
    const bx = world.bowl.x;
    const by = world.bowl.y;
    const bz = world.bowl.z;

    camera.position.set(
      lerp(lean.current.x * 0.35, bx, aim),
      lerp(lean.current.y * 0.22 - (1 - I.camera) * 0.8, by, aim),
      lerp(restZ, bz - 3, dolly)
    );
    look.set(lerp(0, bx, aim), lerp(0, by, aim), lerp(0, bz - 12, aim));
    camera.lookAt(look);
  });
  return null;
}

/** Signals the hero once everything (incl. the font) has rendered a couple of frames. */
function ReadySignal() {
  useEffect(() => {
    let frames = 0;
    let raf = 0;
    const tick = () => {
      if (++frames >= 3) {
        brandState.ready = true;
        brandState.onReady?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

/**
 * Compiles every shader in the background (KHR_parallel_shader_compile) before
 * the first frame. Rendering straight away made three.js compile them
 * synchronously, freezing the page for ~1 s just as the visitor could scroll.
 */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onDone();
    };
    gl.compileAsync(scene, camera).then(finish, finish);
    const t = window.setTimeout(finish, 4000); // never hold the scene back for long
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);
  return null;
}

/**
 * Frame pacing ("demand" frameloop): full rate while the visitor moves the
 * pointer, scrolls or types (the mark leans, the camera flies), half rate once
 * they are idle, when only the dust drifts. No frames at all while the hero is
 * off screen (active=false) or the tab is hidden (rAF stops). The idle scene
 * used to render at 60 fps forever, about a quarter of a desktop's main thread.
 */
const IDLE_AFTER_MS = 1500;
function FramePacer() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const events = ['pointermove', 'wheel', 'scroll', 'touchmove', 'keydown'] as const;
    let lastInput = performance.now();
    let n = 0;
    let raf = 0;
    const poke = () => {
      lastInput = performance.now();
    };
    events.forEach((ev) => window.addEventListener(ev, poke, { passive: true }));
    const loop = (t: number) => {
      n++;
      if (t - lastInput < IDLE_AFTER_MS || n % 2 === 0) invalidate();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      events.forEach((ev) => window.removeEventListener(ev, poke));
    };
  }, [invalidate]);
  return null;
}

/** Keeps brandState.canvas in sync with the canvas size. */
function SizeSync() {
  const size = useThree((s) => s.size);
  useEffect(() => {
    brandState.canvas.w = size.width;
    brandState.canvas.h = size.height;
  }, [size]);
  return null;
}

/* ------------------------------------------------------------------ */

export interface BrandRevealSceneProps {
  /** render only while the hero is on screen */
  active: boolean;
  /** lighter rendering on small / low-power devices */
  low: boolean;
  /** render the extruded "WELCOME TO TOPq ACADEMY" line (loads a 25 KB typeface) */
  welcome?: boolean;
}

/**
 * Adaptive quality: 2 = full (bloom + vignette, sharp DPR), 1 = DPR capped at 1,
 * 0 = also no post-processing (the `low` look). Steps down only while the
 * frame rate stays low, so capable GPUs always get the full scene.
 */
type Quality = 0 | 1 | 2;

export default function BrandRevealScene({ active, low, welcome = false }: BrandRevealSceneProps) {
  const [quality, setQuality] = useState<Quality>(2);
  // no frames until the shaders are compiled (see Precompile)
  const [compiled, setCompiled] = useState(false);
  // fetch the welcome typeface alongside the scene start-up, so it is ready by the time the line plays
  useEffect(() => {
    if (welcome) useLoader.preload(FontLoader, WELCOME_FONT);
  }, [welcome]);
  const maxDpr = quality < 2 ? 1 : low ? 1.25 : 1.75;
  return (
    <Canvas
      className="hero-canvas"
      dpr={[1, maxDpr]}
      frameloop={active && compiled ? 'demand' : 'never'}
      camera={{ position: [0, 0, REST_Z + 5.5], fov: FOV, near: 0.05, far: 80 }}
      gl={{ antialias: !low, powerPreference: 'high-performance' }}
      // production: no per-program error check, which waits on the GPU for each shader
      // (~0.3–1 s of frozen page on first render); shaders are still checked in dev
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = import.meta.env.DEV;
      }}
      aria-hidden="true"
    >
      <color attach="background" args={['#070605']} />
      <fog attach="fog" args={['#0a0806', 10, 34]} />
      <SizeSync />
      <Backdrop />

      <ambientLight intensity={0.22} />
      <directionalLight position={[-4, 5, 7]} intensity={1.5} color="#fff1e2" />
      <directionalLight position={[4, 1, -5]} intensity={2.4} color="#ff7a2a" />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} color="#ffe6cc" position={[0, 5, -6]} scale={[12, 2.5, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[-6, 0, 3]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer intensity={3} color="#ff6a13" position={[6, -1, -2]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} />
      </Environment>

      <Dust count={low ? 350 : 900} />
      <Mark />
      <LightTrail />
      {/* the intro never waits for the typeface: the line joins whenever it has loaded */}
      {welcome && (
        <Suspense fallback={null}>
          <Welcome />
        </Suspense>
      )}
      <Precompile onDone={() => setCompiled(true)} />
      {compiled && <ReadySignal />}
      {active && compiled && <FramePacer />}
      <CameraRig />

      <PerformanceMonitor
        flipflops={2}
        // FramePacer renders the idle scene at half rate on purpose (~30 fps):
        // only a frame rate below that counts as a struggling GPU
        bounds={() => [24, 50]}
        onDecline={() => setQuality((q) => (q > 0 ? ((q - 1) as Quality) : q))}
        onIncline={() => setQuality((q) => (q < 2 ? ((q + 1) as Quality) : q))}
        onFallback={() => setQuality(0)}
      />

      {!low && quality > 0 && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.6} luminanceSmoothing={0.25} />
          <Vignette offset={0.28} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
