// The renderer shared by every short: flat characters in a 3D toon world. One three.js world (the video's scene)
// posed per frame from the video's timeline. Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus with their
// source; the grade is display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so drafts at --scale 0.5 and the 1440x2560 final match.
// Shot crossfades stack a second canvas for the fade frames.
// NOTE: we build our own postprocessing EffectComposer synchronously: @react-three/postprocessing v3 builds its
// composer one render late, so Remotion captured blank frames.
import { setCastLook, type CastLook } from "./castlook";
import { Atmosphere, gradeOf, type Atmos } from "./atmos";
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, Pass, RenderPass, ToneMappingEffect, ToneMappingMode, Effect } from "postprocessing";
import { InkPass, noInkFallback } from "./post/ink";
import { LensBlur, GrainEffect } from "./post/lensblur";
import { ShutterPass } from "./post/shutter";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./post/grade";
import { Kit } from "./build";
import { FPS, W, H } from "./format";
import type { V3 } from "./math";

/** What a video's scene folder provides to the renderer (see videos/_template/scene). */
export type SceneDef = {
  frames: number;
  /** the 3D world: built once, posed per shot + frame; update() aims the camera and returns its look target */
  makeWorld: (kit: Kit) => { root: THREE.Object3D; update: (id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => THREE.Vector3 };
  /** optional GLB kit (Kenney etc.) loaded before the first frame */
  loadKit: () => Promise<Kit>;
  /** shots visible at frame f (two during a crossfade) */
  layersAt: (f: number) => { id: number; alpha: number }[];
  /** depth of field at frame f */
  dofAt: (f: number) => { cInf: number; focus?: (f: number) => V3 };
  /** light preset of a shot */
  lightOf: (id: number) => "day" | "golden";
  /** motion blur: sub-frames to blend at frame f (1 = none), see transitions.ts. World.update must accept fractional frames */
  blurAt?: (f: number) => number;
  /** optional 4-frame white flash (e.g. after the hook) */
  flashAt?: number;
  background?: string;
  /** how people are drawn: "rich" (detailed hair, clothes, faces) or "classic" (default: the look of every video up to 2026-12-26) */
  cast?: CastLook;
  /** shadows of the cast, sun, time of day and weather per shot (engine/atmos.ts); f = frame of the film */
  atmosOf?: (id: number, f: number) => Atmos | undefined;
};

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

/** shutter length in frames. 0.6 looked smeared to the user (2026-12-26): keep it at 0.3 or less */
const SHUTTER = 0.3;
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = (scene: SceneDef) => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("scene kit"));
  useEffect(() => { scene.loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

/** the shot's atmosphere; inputProps `{ atmos: {...} }` lays one over any video (A/B test stills only) */
const atmosAt = (def: SceneDef, id: number, f: number): Atmos => ({ ...def.atmosOf?.(id, f), ...(getInputProps() as { atmos?: Atmos }).atmos });
const Inner: React.FC<{ id: number; kit: Kit; def: SceneDef }> = ({ id, kit, def }) => {
  setCastLook(def.cast);
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => def.makeWorld(kit), [kit, def]);
  const air = useMemo(() => new Atmosphere(world.root), [world]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // Our own composer (built synchronously): @react-three/postprocessing v3 builds its composer one render late, so
  // Remotion's single advance() per frame captured an empty canvas. Order: render -> ink -> lens pre -> lens main ->
  // [bloom + tone map + grade (+ grain)] merged, MSAA 4.
  const { gl, size } = useThree();
  const shutter = useMemo(() => (def.blurAt ? new ShutterPass() : null), [def]);
  const lensPasses = useMemo<EffectPass[]>(() => [], []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    if (on.ink) c.addPass(fx.ink as unknown as Pass);
    lensPasses.length = 0;
    if (on.lens && on.pre) lensPasses.push(new EffectPass(camera, fx.lens.pre));
    if (on.lens) lensPasses.push(new EffectPass(camera, fx.lens.main));
    lensPasses.forEach((p) => c.addPass(p));
    const last: Effect[] = [];
    if (on.bloom) last.push(fx.bloom);
    last.push(fx.tone);
    if (on.grade) last.push(fx.grade);
    if (on.grain) last.push(fx.grain);
    c.addPass(new EffectPass(camera, ...last));
    if (shutter) c.addPass(shutter);
    return c;
  }, [gl, scene, camera, fx, on, shutter, lensPasses]);
  useEffect(() => () => composer.dispose(), [composer]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size.width, size.height]);
  useFrame((_, delta) => {
    const ac = gl.autoClear; gl.autoClear = false;
    const n = shutter ? Math.max(1, Math.round(def.blurAt!(f))) : 1;
    for (let j = 0; j < n; j++) {
      if (n > 1 || def.atmosOf) pose(f + SHUTTER * ((j + 0.5) / n - 0.5) * (n > 1 ? 1 : 0)); // open around the frame
      if (shutter) { shutter.index = j; shutter.count = n; }
      composer.render(delta / n);
    }
    gl.autoClear = ac;
  }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const pose = (at: number) => {
    const a = atmosAt(def, id, at);
    air.before(a);
    target.copy(world.update(id, at, cam, scene));
    air.after(a, scene, cam, target, at / FPS);
    noInkFallback(world.root);
    // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
    const d = def.dofAt(at);
    cam.getWorldDirection(fwd);
    if (d.focus) fpt.set(...d.focus(at)); else fpt.copy(target);
    fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
    fx.lens.cInf = d.cInf;
    // worlds change near / far per shot, but an EffectPass copies them only once: without this every depth is wrong and faces go soft
    for (const p of lensPasses) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  };
  pose(f);
  gradeFor(fx.grade, gradeOf(atmosAt(def, id, f)) ?? def.lightOf(id));
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number; def: SceneDef }> = ({ id, kit, alpha, def }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={W} height={H} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} def={def} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** The 3D picture of a short (no captions, no audio): one world, posed per frame from the video's timeline. */
export const SceneView: React.FC<{ def: SceneDef }> = ({ def }) => {
  const f = useCurrentFrame();
  const kit = useKit(def);
  if (!kit) return null;
  const F = def.flashAt ?? -99;
  const flash = f >= F && f < F + 4 ? [1, 0.75, 0.45, 0.2][f - F] : 0;
  return (
    <AbsoluteFill style={{ background: def.background ?? "#cfe3f2" }}>
      {def.layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} def={def} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
