// Timeline of "You Will Miss This", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

/** set origins: street, lift hall of 1999, viewing room, scan room, doctors' group photo */
export const ST: V3 = [5, 0, 0], HALL: V3 = [1000, 0, 0], TV: V3 = [1000, 0, 60], SCAN: V3 = [1000, 0, 120], DOCS: V3 = [1000, 0, 180];
//                  1  2    3    4     5    6     7     8     9     10    11    12    13    14    15    16    17    18     19    20
export const CUT = [0, 1.0, 2.3, 3.75, 9.5, 11.4, 14.0, 15.2, 17.1, 20.1, 22.3, 25.7, 27.5, 30.4, 33.0, 35.3, 37.0, 38.7, 40.5, 42.7, 44.8];
export const TOTAL = Math.round(CUT[CUT.length - 1] * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// ---- the game: one take, exactly six passes, the same take is rewound and replayed ----
export const THROW = [5.2, 5.86, 6.52, 7.18, 7.84, 8.5], FLY = 0.42;
/** film time -> time inside the game take */
export const takeAt = (id: number, t: number) => (id === 7 ? 9.2 - (t - CUT[6]) * 3.0 : id === 8 ? 5.95 + (t - CUT[7]) * 0.95 : t);
/** which name the shop has: 0 HAT, 1 CAT, 2 BAT, 3 RAT. It changes on cuts, in the open, three times. */
export const FLIP = [42.7, 43.12, 43.46, 43.8];
export const signAt = (id: number, t: number) => (id === 1 ? 0 : id <= 3 ? 1 : id <= 8 ? 2 : id < 20 ? 3 : t >= FLIP[3] ? 3 : t >= FLIP[2] ? 2 : t >= FLIP[1] ? 1 : 0);
export const THUMP = [24.55, 24.75, 24.95, 25.15, 25.35];

const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
const GAME = { look: o(ST, 0, 1.75, -1.2), az: 0.08, el: 0.05, d: 9.2 };
export const CAMS: Record<number, Key[]> = {
  1: [settled({ look: o(ST, 0.05, 0.98, -0.8), az: 0.3, el: -0.03, d: 3.1 }, { look: o(ST, 0.05, 1.02, -0.8), az: 0.3, el: -0.03, d: 2.7 }, ...c(1), { drift: 1 })],
  2: [settled({ look: o(ST, -0.02, 1.6, -1), az: 0.08, d: 8.7 }, { look: o(ST, -0.02, 1.6, -1), az: 0.02, d: 8.2 }, ...c(2), { drift: 1 })],
  3: [settled({ look: o(ST, -0.02, 0.9, -0.6), az: 0.25, el: 0.02, d: 2.5 }, { look: o(ST, 0, 1.0, -0.6), az: 0.2, el: 0.02, d: 2.2 }, ...c(3), { drift: 1 })],
  4: [settled(GAME, { ...GAME, d: 8.8 }, ...c(4), { drift: 1 })],
  5: [settled({ look: o(ST, 0, 1.0, -0.4), az: -0.35, el: 0.02, d: 3.3 }, { look: o(ST, 0, 1.03, -0.4), az: -0.3, el: 0.02, d: 2.9 }, ...c(5), { at: 10.3 })],
  6: [settled({ look: o(ST, 0.25, 1.08, -0.4), az: 0.12, el: 0, d: 3.5 }, { look: o(ST, 0.3, 1.02, -0.4), az: 0.12, el: 0, d: 2.9 }, ...c(6), { at: 12.2 })],
  7: [settled(GAME, GAME, ...c(7))],
  8: [settled(GAME, { look: o(ST, 0.33, 0.9, -2.4), az: 0.06, el: 0.03, d: 5.0 }, ...c(8), { at: 15.65, dur: 0.6 })],
  9: [settled({ look: o(HALL, 0, 1.5, -1.0), az: 0.12, el: 0.05, d: 8.8 }, { look: o(HALL, 0, 1.4, -1.0), az: 0.04, el: 0.05, d: 7.8 }, ...c(9), { at: 18.6 })],
  10: [settled({ look: o(HALL, 0, 1.0, 0.4), az: -0.05, el: 0, d: 5.2 }, { look: o(HALL, 0, 1.15, 0.4), az: 0, el: 0, d: 4.5 }, ...c(10), { at: 21.0 })],
  11: [settled({ look: o(HALL, 0, 1.35, -1.0), az: 0.04, el: 0.03, d: 7.8 }, { look: o(HALL, 0, 1.12, -1.0), az: 0, el: 0, d: 4.3 }, ...c(11), { at: 23.5, dur: 0.7 })],
  12: [settled({ look: o(TV, 0.02, 1.2, -1), az: 0.08, el: 0.05, d: 7.6 }, { look: o(TV, 0.02, 1.2, -1), az: 0.03, el: 0.05, d: 7.0 }, ...c(12))],
  13: [settled({ look: o(TV, 0.1, 1.2, 0.6), az: -0.25, el: 0, d: 4.2 }, { look: o(TV, 0.1, 1.38, 0.6), az: -0.15, el: 0, d: 2.9 }, ...c(13), { at: 29.0, dur: 0.6 })],
  14: [settled({ look: o(SCAN, -0.1, 1.7, -2), az: 0.03, el: 0.02, d: 6.6 }, { look: o(SCAN, 0.5, 1.98, -2.6), az: 0, el: 0, d: 2.9 }, ...c(14), { at: 31.75, dur: 0.7 })],
  15: [settled({ look: o(DOCS, 0, 1.75, -1.4), az: 0, el: 0.06, d: 9.6 }, { look: o(DOCS, 0, 1.75, -1.4), az: 0, el: 0.06, d: 9.0 }, ...c(15), { at: 34.1 })],
  16: [settled({ look: o(SCAN, 0.3, 1.98, -2.6), az: -0.08, el: 0, d: 3.1 }, { look: o(SCAN, 0.5, 1.98, -2.6), az: -0.05, el: 0, d: 2.6 }, ...c(16))],
  17: [settled({ look: o(ST, 0, 1.4, -0.8), az: 0.1, el: 0.03, d: 7.0 }, { look: o(ST, 0, 1.3, -0.8), az: 0.06, el: 0.03, d: 6.2 }, ...c(17))],
  18: [settled({ look: o(ST, 0.36, 1.08, -0.5), az: -0.12, el: -0.02, d: 4.0 }, { look: o(ST, 0.36, 1.03, -0.5), az: -0.1, el: -0.02, d: 3.6 }, ...c(18))],
  19: [settled({ look: o(ST, 0.1, 1.15, -1.4), az: 0.05, el: 0.02, d: 5.2 }, { look: o(ST, 0, 1.8, -3), az: 0, el: 0, d: 8.6 }, ...c(19), { at: 41.35, dur: 0.7 })],
  20: [settled({ look: o(ST, 0, 1.8, -3), az: 0, el: 0, d: 8.5 }, { look: o(ST, 0, 1.8, -3), az: 0, el: 0, d: 8.0 }, ...c(20), { drift: 1 })],
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 9: { kind: "pull" }, 14: { kind: "whip", dir: 1 }, 17: { kind: "into" } };
export const FAST: [number, number][] = [];
/** shots the wobble check skips, with the reason */
export const WOBBLE_OK: Record<number, string> = { 7: "the tape runs backwards at 3x speed" };
export const SHAKES: [number, number, number?][] = THUMP.map((t) => [t, 0.28, 0.3]);
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

/** the sun comes over the road onto the shop fronts; indoors it is the ceiling light in front of the cast */
const DAY: Atmos = { shadows: true, mood: "day", sun: [-0.62, 0.95, 0.6] }, IN: Atmos = { shadows: true, mood: "day", sun: [-0.45, 1.1, 0.75] }, DARK: Atmos = { shadows: true, mood: "night", sun: [0.3, 0.9, 0.8] };
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, [12, 13, 14, 16].includes(id) ? DARK : id >= 9 && id <= 15 ? IN : DAY]));
export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
