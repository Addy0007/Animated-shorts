// Motion lab: the santa-hotline phone pick-up re-acted with the acting / transition / blur tools. It is the reference for how a
// scene should move, and the regression test for the engine: `npm run draft -- motion-lab`. Not a video to post.
import type { VideoDef } from "../../src/engine/video";
import type { SceneDef } from "../../src/engine/Renderer";
import { FPS } from "../../src/engine/format";
import { V3 } from "../../src/engine/math";
import type { Cam } from "../../src/engine/camera";
import { sh, makeTimeline } from "../../src/engine/timeline";
import { makeTransitions } from "../../src/engine/transitions";
import { perform, lipsync, spring, track, Beat, PerformOpts } from "../../src/engine/perform";
import { person, blob, setLightName, Stage, CamInfo } from "../../src/engine/cards";
import { focusVeil, foreground } from "../../src/library/environments/depth";
import { COLONEL, TOON, Outfit, airman } from "../../src/library/characters/people";
import { fxRotary } from "../../src/library/characters/retro";
import { fxSpeech } from "../../src/library/characters/bubbles";
import { World, loadKit } from "../2026-12-25_santa-hotline/scene/world";
import type { CamX } from "../2026-12-25_santa-hotline/scene/cast";
import { BASE, HOME } from "../2026-12-25_santa-hotline/scene/story";
import all from "../2026-12-25_santa-hotline/voice/words.json";

// source time -> lab time: 8.75-13.05 (reach, pick up) then 15.95-18.9 (tiny voice)
const A0 = 8.75, A1 = 13.05, B0 = 15.95, B1 = 18.9, J = A1 - A0;
const words = all.filter((w) => (w.s >= A0 - 0.05 && w.s < A1 - 0.1) || (w.s >= B0 - 0.05 && w.s < B1 - 0.1)).map((w) => { const d = w.s < A1 - 0.1 ? A0 : B0 - J; return { ...w, s: Math.max(0, w.s - d), e: Math.min(w.e, w.s < A1 - 0.1 ? A1 : B1) - d }; });
const TOTAL = Math.round((J + B1 - B0) * FPS), F = (t: number) => Math.round(t * FPS);
const PICK = 12.38 - A0, ASK = 17.33 - B0 + J;
//   21 ringing phone, huge   22 colonel startled   23 grabs it   24 the kid
const SHOTS = [sh(21, 0, F(1.15)), sh(22, F(1.15), F(2.6)), sh(23, F(2.6), F(J)), sh(24, F(J), TOTAL)];
const { layersAt } = makeTimeline(SHOTS);
const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const PH = at(BASE, 0.45, 1.02, 0.2), COL = at(BASE, 0, 0, -0.6), KID = at(HOME, 0.05, 0, -1.0), PH55 = at(HOME, 0.62, 0.9, -0.95);

const cams = (id: number, f: number): Cam => {
  const t = f / FPS, u = (a: number, b: number) => (t - a) / (b - a);
  if (id === 21) return { pos: mix(at(BASE, 0.95, 1.06, 1.35), at(BASE, 0.75, 1.1, 1.15), u(0, 1.15)), look: at(BASE, 0.42, 1.09, 0.2), fov: 40, roll: 0.07 };
  if (id === 22) return { pos: mix(at(BASE, 0.5, 1.4, 2.3), at(BASE, 0.38, 1.42, 2.05), u(1.15, 2.6)), look: at(BASE, 0.2, 1.42, -0.5), fov: 38, roll: 0 };
  if (id === 23) { const p = spring(t - PICK - 0.02, 1.5, 0.9); return { pos: mix(at(BASE, -0.45, 1.3, 2.35), at(BASE, -0.2, 1.52, 1.55), 0.12 * u(2.6, J) + 0.75 * p), look: mix(at(BASE, 0.24, 1.36, -0.5), at(BASE, 0.1, 1.56, -0.5), p), fov: 38, roll: -0.02 }; }
  return { pos: mix(at(HOME, -0.35, 1.12, 1.55), at(HOME, -0.12, 1.12, 1.25), u(J, TOTAL / FPS)), look: at(HOME, 0.08, 1.14, -1.0), fov: 38, roll: 0 };
};
const { camAt, blurAt } = makeTransitions(cams, SHOTS, { 22: { kind: "pull", amount: 0.8 }, 24: { kind: "whip", dir: 1 } }, [[PICK - 0.36, PICK + 0.12]]);

const CORD: [number, number] = [0.98, 0.62];
const colonel: Beat[] = [
  { t: 0, expr: "stern", R: "hips", L: "hips", look: 0, head: 0, lean: 0 },
  { t: 1.32, expr: "shock", hop: 0.09, look: 1, head: 7, lean: -4, L: "shrug", R: "shrug", speed: 1.5 },
  { t: 1.98, expr: "nervous", lean: 1, head: 9, L: "hips", R: "chin" },
  { t: 2.75, expr: "stern", lean: -3, head: -4, look: 0.6, R: "chest" },
  { t: PICK - 0.34, R: [0.84, 0.3], lean: 9, head: 5, look: 1, speed: 1.35 },
  { t: PICK - 0.04, R: "ear", hold: "phone_red", cord: CORD, lean: -3, head: 6, look: 0, hit: 0.06, speed: 1.2 },
  { t: PICK + 0.42, L: "hips", lean: 0, expr: "stern", head: 3 },
];
const kid: Beat[] = [
  { t: J, expr: "smile", R: "ear", L: "hang", hold: "phone", cord: [0.95, 0.9], look: 0.3, lean: 0, head: 5 },
  { t: J + 0.5, expr: "nervous", L: "chest", head: 8, lean: 2, look: 1 },
  { t: ASK - 0.12, expr: "smile", L: "out", head: -5, lean: -3, look: 0, hop: 0.05 },
  { t: ASK + 0.62, expr: "grin", L: "up", head: 7, lean: 3, hop: 0.12 },
];
const kidTalk = lipsync(words, ASK - 0.1, TOTAL / FPS);

const put = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, key: string, p: V3, beats: Beat[], opt: PerformOpts = {}) => {
  const a = perform(t, beats, { i, ...opt });
  out.places.push({ ...person(cam, { i, o, okey: key }, p[0] + a.x, p[1] + a.y, p[2], { side: false, mirror: false }, a.fo, {}), sx: a.sx, sy: a.sy }); blob(out, p[0] + a.x, p[1], p[2], 1 - a.y, 1);
};
const phone = (out: Stage, t: number, p: V3, w: number, col: string, ring: boolean, lifted: boolean) => {
  const r = ring ? Math.round(((t * 1.6) % 1) * 24) / 24 : 0, j = ring ? 0.03 * Math.abs(Math.sin(t * 22)) : 0;
  out.fx.push({ key: `rot|${col}|${r}|${lifted}`, cw: 1000, ch: 800, draw: (q) => { q.g.scale(2, 2); fxRotary(q, col, r, lifted); }, x: p[0], y: p[1] + j, z: p[2], w: w * (1 + 0.6 * j), h: w * 0.8 * (1 - 0.6 * j), rot: ring ? 0.05 * Math.sin(t * 44) : 0 });
};
const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day");
  if (id === 24) {
    focusVeil(out, cam, at(KID, 0, 1.1, 0), 0.88); put(out, cam, t, 10, TOON, "toon", KID, kid, { talk: kidTalk }); phone(out, t, PH55, 0.42, "#34343e", false, true);
    const s = track(t, [[-9, 0], [ASK, 1]], 3.4, 0.5, 0); if (s > 0.02) out.fx.push({ key: "sp", cw: 640, ch: 440, draw: (p) => fxSpeech(p, "Are you\nSanta Claus?", { tail: 0 }), x: KID[0] + 0.05, y: KID[1] + 1.66, z: KID[2] + 0.1, w: 0.78 * s, h: 0.54 * s, rot: 0.02 * Math.sin(t * 3) });
    foreground(out, cam, "pine", -0.95, -0.95, 0.75, "#123a2a", at(HOME, 0, 1.2, -1), 0.5, 0.5);
    return out;
  }
  const picked = t > PICK - 0.04;
  if (id !== 21) focusVeil(out, cam, at(COL, 0, 1.45, 0), 0.86);
  put(out, cam, t, 50, COLONEL, "col", COL, colonel);
  if (id !== 21) ([[-1.35, -1.55], [1.35, -1.55]] as const).forEach(([x, z], i) => put(out, cam, t, 62 + i, airman(2 + i), "air" + i, at(BASE, x, 0, z - 0.55), [{ t: 0, expr: "neutral", L: "belly", R: "belly" }, { t: 1.42 + i * 0.09, expr: "shock", hop: 0.06, L: "cheek", R: "cheek", look: 0 }]));
  phone(out, t, PH, 0.44, "#c8202c", !picked, picked);
  if (id === 22) foreground(out, cam, "shoulder", -1.0, -0.72, 0.8, "#101a38", at(COL, 0, 1.4, 0), 0.6);
  return out;
};
const scene: SceneDef = {
  frames: TOTAL, loadKit, layersAt, blurAt, lightOf: () => "day", dofAt: (f) => ({ cInf: f < SHOTS[1].a ? 9 : 7 }),
  makeWorld: (kit) => { const w = new World(kit, { stage, camAt }); return { root: w.root, update: (id, f, cam, sc) => w.update(id, f, cam, sc) }; },
};
const lab: VideoDef = { slug: "motion-lab", folder: "_lab", title: "Motion lab", scene, words, captions: { emphasis: ["top-secret", "picked", "santa", "claus"] }, coverFrame: 60 };
export default lab;
