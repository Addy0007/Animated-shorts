// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras, transitions, blur, depth of field.
// Read .claude/skills/toonout-short/SKILL.md first. Check the rhythm with `npm run pace -- <slug>`.
import { FPS } from "../../../src/engine/format";
import { V3, lin } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

/** where the sets stand (the library street sits at the origin) */
export const STREET: V3 = [0, 0, 0], ROOM: V3 = [200, 0, 0], RANGE: V3 = [400, 0, 0], DIVE: V3 = [600, 0, 0], ATOM: V3 = [800, 0, 0], OFFICE: V3 = [1000, 0, 0], KITCHEN: V3 = [1100, 0, 0];
//                  1  2    3    4    5    6     7      8     9      10    11     12    13     14    15     16    17     18    19    20     21     22     end
export const CUT = [0, 2.9, 5.6, 8.2, 9.5, 12.2, 13.85, 15.6, 20.35, 21.7, 25.25, 27.3, 31.25, 32.4, 34.15, 35.8, 36.85, 37.9, 39.6, 40.9, 42.25, 43.6, 46.6];
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const TOTAL = SHOTS[SHOTS.length - 1].b;
/** moments that picture and sound share */
export const BET = 3.63, EDGE = 22.62, BUMP = 26.4, REFUSE = 29.5, SHOVE = 31.5, CALLS = 35.2, HUG = 36.45, FIVE = 37.4, KISS = 38.46, NO = 40.14, PAYS = 41.49, SLAP = 42.79;
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** camera depth in the dive tunnel: past the cells, past the molecules, and it slows down in front of the two atoms */
export const diveZ = (t: number) => { const k: [number, number][] = [[15.6, 7], [16.5, -4], [17.5, -27], [18.6, -58], [19.35, -74.5], [20.35, -77]]; const s = (x: number) => lin(k, x); return (s(t - 0.24) + s(t - 0.12) + s(t) + s(t + 0.12) + s(t + 0.24)) / 5; };

/** the standard move (user approved 2027-01-01; skill, section 4): lands softly, pushes in about 25 % and travels sideways through most of the shot. */
export const travel = (p: V3, az: number, el: number, d: number, dir: number, t0: number, t1: number, x: { from?: number; at?: number; dur?: number } = {}): Key => {
  const d0 = x.from ?? d / 0.75, h = 0.05 * d0 * dir, L = (k: number): V3 => [p[0] + Math.cos(az) * k, p[1], p[2] - Math.sin(az) * k];
  return settled({ look: L(-h), az: az + 0.15 * dir, el, d: d0 }, { look: L(h), az: az - 0.15 * dir, el, d }, t0, t1, { hold: 0.3, dur: x.dur ?? 0.6 * (t1 - t0), drift: 0.5, at: x.at });
};
const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
export const CAMS: Record<number, Key[]> = {
  1: [travel(o(ROOM, 0.05, 1.16, -0.6), 0.05, 0.02, 2.9, 0.5, 0, 1.6, { from: 3.5 }), { ...travel(o(ROOM, -0.12, 1.24, -0.5), -0.06, 0.0, 1.95, 0, 1.6, 2.9, { from: 2.3 }), f: 48, cut: true }],            // hook: red face, fingers pressed, friend smirks
  2: [travel(o(ROOM, 0.05, 1.12, -0.8), -0.08, 0.04, 4.3, -0.4, ...c(2), { from: 5.6, at: BET })],    // the bet, TOON holds the money
  3: [travel(o(ROOM, 0.45, 1.4, -0.8), 0.06, 0.0, 2.7, 0.5, ...c(3))],                            // easiest money ever
  4: [travel(o(ROOM, 0, 1.25, -0.6), 0, 0.02, 2.0, 0, ...c(4), { from: 3.0 })],                     // fingertips fill the frame
  5: [travel(o(RANGE, 0, 2.15, -2), 0.1, -0.03, 8.0, 0.8, ...c(5), { from: 11 })],                   // WOW: skin mountains
  6: [travel(o(RANGE, 0.0, 1.55, -3.2), 0, -0.02, 7.6, 0.25, ...c(6), { from: 9.2 })],            // one peak meets, the next one misses
  7: [travel(o(RANGE, 0.1, 1.3, -0.3), 0.05, 0.0, 3.5, 0.4, ...c(7), { from: 4.5 })],                 // "still touching"
  8: [{ f: 0, s: (f) => { const t = f / FPS, z = diveZ(t), u = (t - 15.6) / 4.75; return { pos: o(DIVE, 0.5 * Math.sin(u * 5), 0.35 * Math.sin(u * 4 + 1), z), look: o(DIVE, 0, 0, z - 9), fov: 42, roll: 0.2 * Math.sin(u * 4.2) * (1 - u) }; } }], // LONG SHOT: the dive
  9: [travel(o(ATOM, 0.05, 1.3, 0.2), 0.05, 0.0, 3.2, 0.5, ...c(9), { from: 4.1 })],                  // here's the problem
  10: [travel(o(ATOM, 0, 1.25, -0.5), 0.0, 0.0, 4.5, 0.15, ...c(10), { from: 5.6, at: 22.0, dur: 2.6 })], // an atom has no edge
  11: [travel(o(ATOM, -0.1, 1.2, -0.3), 0.06, 0.02, 4.4, -0.5, ...c(11), { from: 5.4, at: 25.5 })],     // nothing to bump into
  12: [travel(o(ATOM, 0, 1.0, -0.4), 0, 0.03, 5.3, 0, ...c(12), { from: 7.8, at: 28.0, dur: 2.2 })],   // LONG SHOT: push them together
  13: [travel(o(ATOM, 0, 1.0, -0.4), 0, 0.03, 7.4, 0, ...c(13), { from: 5.3, at: SHOVE, dur: 0.4 })],  // they shove back: the camera is pushed out too
  14: [travel(o(ROOM, 0, 1.25, -0.6), 0, 0.02, 2.2, 0, ...c(14), { from: 2.9 })],                    // the tips squash, the nerve fires
  15: [travel(o(OFFICE, 0.0, 0.72, -0.8), -0.05, 0.02, 3.3, -0.5, ...c(15))],                       // the brain takes the call
  16: [travel(o(STREET, 0.02, 1.25, -1), 0.6, 0.03, 3.4, 0.35, ...c(16), { from: 3.9 })],                // hug
  17: [travel(o(ROOM, 0.0, 1.35, -0.8), -0.08, 0.0, 3.3, -0.35, ...c(17), { from: 3.8 })],            // high five
  18: [travel(o(KITCHEN, 0.05, 1.15, -0.6), 0.06, 0.03, 2.7, 0.35, ...c(18), { from: 3.5 })],         // grandma's kiss
  19: [travel(o(ATOM, 0, 1.15, -0.4), 0, 0.0, 4.5, 0, ...c(19), { from: 5.5, at: 39.9 })],           // NO!
  20: [travel(o(ROOM, 0.02, 1.3, -0.8), 0.06, 0.02, 3.2, 0.4, ...c(20), { from: 4.1 })],             // pays up
  21: [travel(o(ROOM, 0.02, 1.35, -0.8), -0.06, 0.0, 3.0, -0.3, ...c(21), { from: 3.5 })],           // slap
  22: [travel(o(ROOM, 0.05, 1.16, -0.6), 0.05, 0.02, 2.95, 0, ...c(22), { from: 3.5, at: 44.5, dur: 1.2 })], // technically... -> same picture as shot 1
};
export const KICKS: [number, number][] = [[SLAP + 0.02, 0.05]];
/** transition INTO a shot */
export const TRANS: Record<number, Trans> = { 5: { kind: "into" }, 8: { kind: "into" }, 14: { kind: "pull" }, 16: { kind: "whip", dir: 1 }, 20: { kind: "whip", dir: -1 } };
export const FAST: [number, number][] = [];
/** the ground shakes: [second, strength 0.3 .. 1, length s]; always with a cause on screen */
export const SHAKES: [number, number, number?][] = [[SHOVE, 0.5, 0.4]];
/** people who fall on purpose */
export const WOBBLE_OK: Record<number, string> = {};
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

/** light and weather per shot (engine/atmos.ts) */
const air = (mood: Atmos["mood"], sun: V3, shadows = true): Atmos => ({ shadows, mood, sun });
const DARK = [9, 10, 11, 12, 13, 19];
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, DARK.includes(id) ? air("night", [-0.5, 0.75, 0.6]) : id === 8 ? air("day", [-0.3, 0.7, 0.8], false) : id === 16 ? air("day", [-0.7, 0.75, 0.45]) : id >= 5 && id <= 7 ? air("day", [-0.4, 0.5, 0.9]) : air("day", [-0.45, 0.8, 0.6])]));

export const DOF: Dof[] = [{ f: 0, cInf: 1.5 }];
export const dofAt = makeDof(DOF);
