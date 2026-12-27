// Look lab: the reference for engine/atmos.ts (shadows, sun, mood, weather), library/environments/impact.ts and the calm camera, on the
// street set. `npm run draft -- look-lab`. Not a video to post.
//   1 day, shadows toward the lens   2 foggy dawn   3 rain at night, lightning   4 snow   5 golden evening, a blast   6 aftermath
import * as THREE from "three";
import type { VideoDef } from "../../src/engine/video";
import type { SceneDef } from "../../src/engine/Renderer";
import { FPS } from "../../src/engine/format";
import type { V3 } from "../../src/engine/math";
import { type Key, makeCams, settled, withShake } from "../../src/engine/camera";
import { type Atmos, sunBehind } from "../../src/engine/atmos";
import { sh, makeTimeline } from "../../src/engine/timeline";
import { type Beat, type PerformOpts, perform } from "../../src/engine/perform";
import { SUN, type CamInfo, type Stage, blob, person, setLightName } from "../../src/engine/cards";
import { Stagehand } from "../../src/engine/stagehand";
import { NOINK } from "../../src/engine/post/ink";
import { boom, dustKick, fire, smoke, soundRings } from "../../src/library/environments/impact";
import { street } from "../../src/library/environments/street";
import { BOSS, ENGINEER, GUS, IVY, LEO, MAX, type Outfit, TOON } from "../../src/library/characters/people";

const CUT = [0, 2.4, 4.8, 7.4, 9.8, 12.6, 15];
export const TOTAL = CUT[6] * FPS, SHOTS = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
const { layersAt } = makeTimeline(SHOTS), BANG = 10.75, STRIKE = 6.0, B: V3 = [0.65, 0.7, -2.2];
const CAMS: Record<number, Key[]> = {
  1: [settled({ look: [0, 1.05, -0.8], az: 1.0, el: 0.1, d: 6 }, { look: [0, 1.15, -0.8], az: 0.85, el: 0.1, d: 4.4 }, CUT[0], CUT[1])],
  2: [settled({ look: [0, 1.15, -0.8], az: 1.1, d: 6.4 }, { look: [0, 1.36, -0.8], az: 1.0, d: 3.6 }, CUT[1], CUT[2], { at: 3.2 })],
  3: [settled({ look: [-1.1, 1.3, -0.8], az: -0.95, d: 6.6 }, { look: [-1.1, 1.36, -0.8], az: -0.8, d: 3.6 }, CUT[2], CUT[3], { at: 5.4 })],
  4: [settled({ look: [0.05, 0.95, -0.6], az: 0.9, d: 5.4 }, { look: [0.05, 1.05, -0.6], az: 0.75, d: 3.8 }, CUT[3], CUT[4])],
  5: [settled({ look: [0.1, 1.15, -1.2], az: 0.75, el: 0.08, d: 6.6 }, { look: [0.3, 1.5, -1.3], az: 0.8, el: 0.08, d: 8.4 }, CUT[4], CUT[5], { at: BANG, dur: 0.5 })],
  6: [settled({ look: [0.35, 1.2, -1], az: 0.5, d: 5.6 }, { look: [0, 1.36, -1], az: 0.4, d: 3.6 }, CUT[5], CUT[6])],
};
export const camAt = withShake(makeCams(CAMS).camAt, [[BANG, 1, 0.9], [STRIKE + 0.15, 0.25, 0.8]]);
// the shops stand behind the cast, so the sun comes down the street (a little from the road side): the pavement stays lit
const behind = (id: number, az: number, el: number) => sunBehind(camAt(id, SHOTS[id - 1].a), az, el);
const AIR: Record<number, Atmos> = {
  1: { shadows: true, mood: "day", sun: behind(1, -0.95, 0.75) },
  2: { shadows: true, mood: "dawn", weather: "fog", sun: behind(2, -0.75, 0.42) },
  3: { shadows: true, mood: "night", weather: "rain", strength: 1.2, sun: behind(3, 1.2, 0.8), lightning: [STRIKE] },
  4: { shadows: true, mood: "overcast", weather: "snow", sun: behind(4, -1.2, 0.8) },
  5: { shadows: true, mood: "golden", sun: behind(5, -1.25, 0.5), weather: "dust" },
  6: { shadows: true, mood: "dusk", sun: behind(6, -1.3, 0.45), weather: "embers", strength: 0.8 },
};
const act = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, key: string, at: V3, beats: Beat[], opt: PerformOpts = {}) => {
  const a = perform(t, beats, { i, ...opt });
  out.places.push({ ...person(cam, { i, o, okey: key }, at[0] + a.x, at[1] + a.y, at[2], { side: false, mirror: false }, a.fo, {}), sx: a.sx, sy: a.sy }); blob(out, at[0] + a.x, at[1], at[2], Math.max(0.4, 1 - a.y), 1);
};
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  if (id === 1) { act(out, cam, t, 4, BOSS, "boss", [0.1, 0, -0.8], [{ t: 0, expr: "smug", L: "hips", R: "hips", lean: -2 }, { t: 0.7, expr: "stern", R: "pointUp", pointR: true, head: 5 }, { t: 1.5, expr: "mean", R: "chest", L: "hips", lean: 4, look: -0.6 }]); act(out, cam, t, 5, LEO, "leo", [-2.6, 0, -2.2], [{ t: 0, expr: "nervous", L: "belly", R: "chin", look: -0.8 }]); }
  if (id === 2) { act(out, cam, t, 6, IVY, "ivy", [0, 0, -0.8], [{ t: T, expr: "neutral", L: "belly", R: "belly", look: 0.4 }, { t: T + 0.75, expr: "suspicious", look: -1, head: -5 }, { t: T + 1.4, expr: "nervous", R: "chest", L: "belly", lean: 4, look: -0.8 }]); act(out, cam, t, 7, GUS, "gus", [-3.6, 0, -3.0 + 0.2 * (t - T)], [{ t: T, expr: "neutral", L: "hang", R: "hang" }]); }
  if (id === 3) act(out, cam, t, 8, MAX, "max", [-1.1, 0, -0.8], [{ t: T, expr: "tired", L: "hang", R: "hang", crouch: 0.25, lean: 3 }, { t: STRIKE + 0.06, expr: "terror", hop: 0.1, L: "cheek", R: "cheek", crouch: 0, lean: -5, speed: 1.7 }, { t: STRIKE + 0.85, expr: "panic", crouch: 0.35, L: "chest", R: "chest" }]);
  if (id === 4) act(out, cam, t, 10, TOON, "toon", [0.05, 0, -0.6], [{ t: T, expr: "smile", L: "hang", R: "hang", look: 0.2 }, { t: T + 0.6, expr: "lick", L: "out", R: "out", lean: -4, head: -6 }, { t: T + 1.4, expr: "laugh", L: "up", R: "up", hop: 0.14 }]);
  if (id === 5) {
    act(out, cam, t, 11, ENGINEER, "eng", [-0.75, 0, -0.8], [{ t: T, expr: "smug", L: "hips", R: "hips" }, { t: T + 0.45, expr: "grin", R: "point", pointR: true, look: 0.9, lean: 3 }, { t: BANG + 0.1, expr: "terror", L: "up", R: "up", hop: 0.16, lean: -12, look: 0.6, speed: 1.9 }, { t: BANG + 0.9, expr: "dazed", L: "hang", R: "hang", crouch: 0.4, lean: -3 }]);
    if (t < BANG) fire(out, t, { at: [B[0], 0, B[2]], h: 0.35 + 0.5 * (t - T) }); if (t > T + 0.5 && t < BANG) soundRings(out, t, { at: [B[0], 0.6, B[2]], t0: T + 0.5, t1: BANG, r: 0.9 });
    boom(out, t, { at: B, t0: BANG, size: 1.15 }); dustKick(out, t, { at: [-0.75, 0, -0.75], t0: BANG + 0.45 });
  }
  if (id === 6) { act(out, cam, t, 11, ENGINEER, "eng", [-0.1, 0, -1], [{ t: T, expr: "dazed", L: "hang", R: "hang", crouch: 0.35 }, { t: T + 0.9, expr: "nervous", R: "chin", crouch: 0.1, look: 0.9 }, { t: T + 1.6, expr: "deadpan", L: "shrug", R: "shrug", look: 0, crouch: 0 }]); smoke(out, t, { at: [0.1, 0.1, -2.7], size: 0.6, rise: 1.3 }); fire(out, t, { at: [-0.15, 0, -2.5], h: 0.7 }); fire(out, t, { at: [0.35, 0, -2.4], h: 0.5, seed: 1 }); }
  return out;
};
class World {
  root = new THREE.Group(); private hand = new Stagehand(this.root); private st = street(this.root, { clear: [-5.6, 6.2] });
  constructor() { const s = new THREE.DirectionalLight("#fff3e0", 2.8); s.position.set(-3, 7, 5); s.castShadow = true; this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), s, s.target); }
  update(id: number, f: number, cam: THREE.PerspectiveCamera) {
    const c = camAt(id, f), look = new THREE.Vector3(...c.look); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    SUN.set(-0.35, 0.8, 0.5).normalize(); this.st.night(["night", "dusk", "storm"].includes(AIR[id].mood ?? "")); this.hand.show(stage(id, f / FPS, { pos: cam.position, right: new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), sun: SUN }), cam); return look;
  }
}
const scene: SceneDef = { frames: TOTAL, makeWorld: () => new World(), loadKit: async () => ({}), layersAt, dofAt: () => ({ cInf: 2 }), lightOf: () => "day", cast: "rich", atmosOf: (id) => AIR[id] };
const look: VideoDef = { slug: "look-lab", folder: "_lab", title: "Look lab", scene, words: [], captions: false, coverFrame: 30 };
export default look;
