// Timeline of "What If Your Body Absorbed Everything You Eat?", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

/** where the sets stand */
export const KIT: V3 = [200, 0, 0], BATH: V3 = [260, 0, 0], NURS: V3 = [320, 0, 0], GUT: V3 = [500, 0, 0], ROAD: V3 = [0, -0.12, 4.3];
//                  1  2     3     4     5     6     7      8      9      10     11     12     13     14     15    16     17     18     19     20     21    22
export const CUT = [0, 2.62, 4.78, 6.1, 7.66, 9.56, 11.4, 12.98, 14.24, 15.3, 17.56, 18.86, 19.84, 21.74, 23.46, 26.3, 27.64, 28.86, 30.3, 31.68, 34.28, 35.6, 36.9];
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const TOTAL = SHOTS[SHOTS.length - 1].b;
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that picture and sound share */
export const FULL = 5.3, SLAM = 27.2, BROWN = 22.68;

const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
/** full-frame drawings are pinned to the lens: the camera only has to look at something calm */
export const CAMS: Record<number, Key[]> = {
  1: [settled({ look: o(KIT, 0, 0.98, -0.7), az: 0.1, el: 0.02, d: 4.5 }, { look: o(KIT, 0, 0.94, -0.7), az: 0.05, el: 0.02, d: 3.9 }, 0, 1.74, { at: 0.95 }),
    { ...settled({ look: o(KIT, 0, 1.0, -0.7), az: -0.3, el: -0.08, d: 3.1 }, { look: o(KIT, 0, 1.0, -0.7), az: -0.26, el: -0.08, d: 2.8 }, 1.74, CUT[1], { drift: 1 }), f: 52, cut: true }],
  2: [settled({ look: o(KIT, 0, 0.92, -0.7), az: -0.16, el: 0.1, d: 3.1 }, { look: o(KIT, 0, 0.9, -0.7), az: -0.1, el: 0.1, d: 2.7 }, ...c(2), { at: 3.74 })],
  3: [settled({ look: o(KIT, 0, 1.16, -0.7), az: 0.3, el: -0.1, d: 5.0 }, { look: o(KIT, 0, 1.16, -0.7), az: 0.26, el: -0.1, d: 4.6 }, ...c(3))],
  4: [settled({ look: o(KIT, 0, 1.22, -0.7), az: -0.12, el: 0.02, d: 5.5 }, { look: o(KIT, 0, 1.22, -0.7), az: -0.06, el: 0.02, d: 5.0 }, ...c(4), { at: 6.86 })],
  5: [settled({ look: o(ROAD, -5, 1.15, 0), az: 1.3, el: 0.0, d: 5.4 }, { look: o(ROAD, 5, 1.15, 0), az: 1.3, el: 0.0, d: 4.6 }, ...c(5), { drift: 1 })],
  6: [settled({ look: o(BATH, 0.1, 0.98, -1.0), az: 0.08, el: 0.02, d: 4.9 }, { look: o(BATH, -0.1, 1.12, -0.9), az: 0.04, el: 0.02, d: 3.0 }, ...c(6), { at: 10.66, dur: 0.5 })],
  7: [settled({ look: o(ROAD, 0, 1.2, 0), az: 1.36, el: 0.05, d: 5.6 }, { look: o(ROAD, 0, 1.2, 0), az: 1.42, el: 0.05, d: 5.1 }, ...c(7))],
  8: [settled({ look: o(BATH, 0, 1.0, -1.0), az: -0.14, el: 0.02, d: 4.3 }, { look: o(BATH, 0, 0.98, -1.0), az: -0.1, el: 0.02, d: 3.7 }, ...c(8))],
  9: [settled({ look: o(BATH, 0.1, 0.88, -1.4), az: 0.16, el: 0.12, d: 5.6 }, { look: o(BATH, 0.1, 0.88, -1.4), az: 0.14, el: 0.12, d: 5.2 }, ...c(9))],
  10: [settled({ look: o(GUT, 0, 2.3, -8), az: 0.03, el: 0.09, d: 15 }, { look: o(GUT, 0, 1.1, -8), az: 0, el: 0.05, d: 9 }, ...c(10), { at: 15.9, dur: 1.3 })],
  11: [settled({ look: o(GUT, 0.15, 0.72, -1), az: -0.2, el: 0.02, d: 5.0 }, { look: o(GUT, 0.25, 0.68, -1), az: -0.16, el: 0.02, d: 4.6 }, ...c(11))],
  12: [settled({ look: o(GUT, 0, 0.62, -0.6), az: 0.22, el: 0, d: 3.9 }, { look: o(GUT, 0, 0.58, -0.6), az: 0.18, el: 0, d: 3.5 }, ...c(12))],
  13: [settled({ look: o(GUT, 0.1, 0.8, -0.6), az: -0.12, el: 0.02, d: 5.2 }, { look: o(GUT, 0, 0.56, -0.5), az: -0.06, el: 0, d: 3.4 }, ...c(13), { at: 20.7 })],
  14: [settled({ look: o(GUT, 0, 0.52, -0.5), az: 0.1, el: -0.03, d: 3.4 }, { look: o(GUT, 0, 0.46, -0.5), az: 0.06, el: -0.03, d: 2.9 }, ...c(14), { at: 22.3 })],
  15: [settled({ look: o(NURS, 0, 1.0, -0.5), az: 0.16, el: 0.06, d: 4.2 }, { look: o(NURS, 0, 0.94, -0.5), az: 0.08, el: 0.06, d: 3.2 }, ...c(15), { at: 25.0 })],
  16: [settled({ look: o(GUT, 0.8, 1.05, -1.6), az: -0.14, el: -0.02, d: 6.3 }, { look: o(GUT, 0.8, 1.0, -1.6), az: -0.12, el: -0.02, d: 5.8 }, ...c(16))],
  17: [settled({ look: o(GUT, 0.9, 0.95, -1.6), az: 0.1, el: 0.06, d: 5.0 }, { look: o(GUT, 0.9, 0.92, -1.6), az: 0.08, el: 0.06, d: 4.4 }, ...c(17))],
  18: [settled({ look: o(BATH, 0, 1.4, -1), d: 5 }, { look: o(BATH, 0, 1.4, -1), d: 4.8 }, ...c(18), { drift: 1 })],
  19: [settled({ look: o(BATH, 0, 1.02, -0.9), az: 0.1, el: 0.02, d: 4.5 }, { look: o(BATH, 0, 1.0, -0.9), az: 0.06, el: 0.02, d: 4.0 }, ...c(19))],
  20: [settled({ look: o(ROAD, 0, 4.3, 0), az: 1.3, el: -0.04, d: 4.6 }, { look: o(ROAD, 0, 2.7, 0), az: 1.3, el: -0.03, d: 12.5 }, ...c(20), { at: 32.35, dur: 1.1 })],
  21: [settled({ look: o(ROAD, -3, 1.0, 0), az: 1.5, el: 0.04, d: 5.2 }, { look: o(ROAD, 4, 1.0, 0), az: 1.5, el: 0.04, d: 5.2 }, ...c(21), { drift: 1 })],
  22: [settled({ look: o(KIT, 0, 1.0, -0.7), az: 0.14, el: 0.02, d: 4.9 }, { look: o(KIT, 0, 0.98, -0.7), az: 0.1, el: 0.02, d: 4.5 }, ...c(22), { drift: 1 })],
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 5: { kind: "whip", dir: 1 }, 10: { kind: "into" }, 20: { kind: "whip", dir: -1 } };
export const FAST: [number, number][] = [];
export const SHAKES: [number, number, number?][] = [[13.56, 0.35, 0.5], [SLAM, 0.8, 0.5]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

const IN: Atmos = { shadows: true, mood: "day", sun: [-0.45, 1.1, 0.75] }, STREET: Atmos = { shadows: true, mood: "day", sun: [0.35, 0.95, 0.75] }, GOLD: Atmos = { shadows: true, mood: "golden", sun: [0.5, 0.75, 0.6] }, NEON: Atmos = { shadows: true, mood: "dusk", sun: [0.3, 1.0, 0.7] };
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, [5, 7, 21].includes(id) ? STREET : id === 20 ? GOLD : (id >= 10 && id <= 14) || id === 16 || id === 17 ? NEON : IN]));
export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
