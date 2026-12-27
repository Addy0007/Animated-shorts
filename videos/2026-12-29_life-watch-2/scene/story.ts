// Timeline of "The Man Who Survived Zero (Part 2)", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
import { BANK, ST } from "../../../src/library/environments/timeplaces";
export { FPS };
export type { V3, ShotDef };

//                  1  2    3    4    5    6    7    8     9     10     11    12     13    14    15     16     17     18     19    20     21     22    23    24     25    26    27     28     29
export const CUT = [0, 1.7, 3.2, 5.0, 6.3, 7.7, 9.6, 11.3, 13.0, 13.95, 15.9, 17.65, 18.6, 20.6, 22.05, 23.65, 25.25, 26.65, 28.1, 29.35, 30.85, 31.7, 32.4, 33.25, 34.2, 35.4, 36.95, 38.55, 40.35, 42.6];
export const TOTAL = Math.round(CUT[CUT.length - 1] * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that the picture and the sound share */
export const EYES = 4.02, SLAM = 16.45, CATCH = 25.95, TEAR = 27.4, RIP = 30.2, RAIN = 36.75, FLIP = 40.75;

const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
const INSERT = (i: number, az = 0.75, el = 0.03): Key[] => [settled({ look: o(ST, 0, 1.6, -2), az, el, d: 6 }, { look: o(ST, 0, 1.6, -2), az, el, d: 5.6 }, ...c(i), { drift: 1 })];
const GROUND = (i: number): Key[] => [settled({ look: o(ST, 0, 0, -0.4), az: 0.1, el: 1.0, d: 3 }, { look: o(ST, 0, 0, -0.4), az: 0.1, el: 1.0, d: 2.7 }, ...c(i), { drift: 1 })];
export const CAMS: Record<number, Key[]> = {
  1: [settled({ look: o(ST, 0, 1.3, -1.2), az: 0.1, el: -0.04, d: 5.0 }, { look: o(ST, -0.1, 1.22, -1.2), az: 0.06, el: -0.02, d: 4.0 }, ...c(1), { drift: 1 })],
  2: INSERT(2),
  3: [settled({ look: o(ST, 0.42, 1.34, -1.4), az: -0.06, el: 0, d: 2.9 }, { look: o(ST, 0.42, 1.38, -1.4), az: -0.06, el: 0, d: 2.2 }, ...c(3), { at: EYES - 0.1, dur: 0.35 })],
  4: [settled({ look: o(ST, 0.02, 1.25, -1.2), az: 0.12, el: 0.02, d: 5.0 }, { look: o(ST, 0.02, 1.25, -1.2), az: 0.08, el: 0.02, d: 4.6 }, ...c(4))],
  5: [settled({ look: o(ST, 0.02, 1.2, -1.2), az: -0.14, el: 0, d: 4.2 }, { look: o(ST, 0.02, 1.22, -1.2), az: -0.1, el: 0, d: 3.8 }, ...c(5))],
  6: [settled({ look: o(ST, 0.27, 1.28, -2.0), az: 0.03, el: 0.02, d: 6.8 }, { look: o(ST, 0.27, 1.3, -2.0), az: 0.02, el: 0.02, d: 6.3 }, ...c(6))],
  7: [settled({ look: o(ST, 0.42, 1.34, -1.4), az: 0.2, el: -0.03, d: 3.0 }, { look: o(ST, 0.42, 1.36, -1.4), az: 0.16, el: -0.03, d: 2.6 }, ...c(7))],
  8: [settled({ look: o(ST, 0.62, 1.5, -2.5), az: -0.05, el: 0, d: 5.4 }, { look: o(ST, 0.62, 0.72, -2.5), az: -0.02, el: 0, d: 3.2 }, ...c(8), { at: 12.1, dur: 0.6 })],
  9: [settled({ look: o(ST, -0.46, 1.08, -1.0), az: -0.3, el: 0, d: 2.7 }, { look: o(ST, -0.46, 1.1, -1.0), az: -0.3, el: 0, d: 2.4 }, ...c(9), { drift: 1 })],
  10: [settled({ look: o(BANK, 0, 1.45, -1.6), az: 0.08, el: 0.02, d: 6.6 }, { look: o(BANK, 0, 1.45, -1.8), az: 0.04, el: 0.02, d: 6.0 }, ...c(10))],
  11: [settled({ look: o(BANK, 0, 1.3, -2.4), az: 0.02, el: 0.03, d: 6.4 }, { look: o(BANK, 0, 1.25, -2.4), az: 0, el: 0.03, d: 5.6 }, ...c(11), { at: 16.95 })],
  12: [settled({ look: o(ST, 0.02, 1.2, -1.2), az: 0.05, el: 0, d: 4.4 }, { look: o(ST, 0.02, 1.22, -1.2), az: 0.05, el: 0, d: 4.0 }, ...c(12), { drift: 1 })],
  13: [settled({ look: o(ST, 0, 1.45, -1.6), az: 0.16, el: -0.08, d: 6.6 }, { look: o(ST, 0, 1.45, -1.6), az: 0.12, el: -0.08, d: 6.2 }, ...c(13))],
  14: [settled({ look: o(ST, 0.36, 1.3, -1.4), az: 0.14, el: 0, d: 3.1 }, { look: o(ST, 0.36, 1.32, -1.4), az: 0.1, el: 0, d: 2.8 }, ...c(14))],
  15: [settled({ look: o(ST, -0.46, 1.06, -1.0), az: 0.3, el: 0, d: 2.9 }, { look: o(ST, -0.46, 1.1, -1.0), az: 0.26, el: 0, d: 2.5 }, ...c(15), { at: 23.0 })],
  16: [settled({ look: o(ST, 0, 1.35, -0.9), az: -0.04, el: 0, d: 6.2 }, { look: o(ST, 0, 1.35, -0.9), az: -0.02, el: 0, d: 5.8 }, ...c(16))],
  17: [settled({ look: o(ST, 0.12, 1.2, -0.6), az: -0.4, el: 0, d: 4.5 }, { look: o(ST, 0.12, 1.2, -0.6), az: -0.36, el: 0, d: 4.0 }, ...c(17), { at: CATCH })],
  18: [settled({ look: o(ST, 0.18, 1.15, -0.6), az: -0.25, el: 0, d: 4.0 }, { look: o(ST, 0.22, 1.18, -0.6), az: -0.22, el: 0, d: 3.6 }, ...c(18), { at: TEAR })],
  19: INSERT(19, -0.6),
  20: [settled({ look: o(ST, 0.02, 1.02, -0.6), az: 0.35, el: 0, d: 3.0 }, { look: o(ST, 0.02, 1.05, -0.6), az: 0.32, el: 0, d: 2.7 }, ...c(20))],
  21: GROUND(21), 23: GROUND(23),
  22: [settled({ look: o(ST, 0, 1.12, -0.6), az: -0.05, el: 0, d: 2.3 }, { look: o(ST, 0, 1.12, -0.6), az: -0.05, el: 0, d: 2.1 }, ...c(22), { drift: 1 })],
  24: [settled({ look: o(ST, 0, 1.14, -0.6), az: 0, el: 0, d: 2.0 }, { look: o(ST, 0, 1.14, -0.6), az: 0, el: 0, d: 1.95 }, ...c(24), { drift: 1 })],
  25: [settled({ look: o(ST, -0.08, 1.3, -1.2), az: 0.12, el: -0.02, d: 4.9 }, { look: o(ST, -0.08, 1.3, -1.2), az: 0.08, el: -0.02, d: 5.0 }, ...c(25))],
  26: [settled({ look: o(ST, -1.12, 1.32, -0.99), az: -0.2, el: 0, d: 2.5 }, { look: o(ST, -1.12, 1.34, -0.99), az: -0.2, el: 0, d: 2.3 }, 35.4, 35.8, { drift: 1 }), // quick, quick, wide
    { ...settled({ look: o(ST, 0.4, 1.36, -0.82), az: 0.25, el: 0, d: 2.5 }, { look: o(ST, 0.4, 1.38, -0.82), az: 0.25, el: 0, d: 2.3 }, 35.8, 36.2, { drift: 1 }), f: Math.round(35.8 * FPS), cut: true },
    { ...settled({ look: o(ST, 0, 1.75, -1.6), az: 0.28, el: 0.1, d: 7.6 }, { look: o(ST, 0, 1.85, -1.6), az: 0.24, el: 0.1, d: 8.6 }, 36.2, CUT[26], { at: 36.45, dur: 0.6 }), f: Math.round(36.2 * FPS), cut: true }],
  27: [settled({ look: o(ST, 0, 0.5, -0.8), az: 0.5, el: 0.12, d: 3.4 }, { look: o(ST, 0, 0.45, -0.8), az: 0.46, el: 0.12, d: 3.0 }, ...c(27))],
  28: [settled({ look: o(BANK, 0, 1.45, -1.6), az: 0.06, el: 0.02, d: 6.6 }, { look: o(BANK, 0, 1.35, -1.2), az: 0.03, el: 0.02, d: 5.6 }, ...c(28))],
  29: GROUND(29),
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 10: { kind: "into" }, 12: { kind: "whip", dir: -1 }, 28: { kind: "pull" } };
export const FAST: [number, number][] = []; // none: motion blur smeared the faces (user rule: no visible blur)
export const SHAKES: [number, number, number?][] = [[SLAM, 0.8, 0.5], [CATCH, 0.45, 0.35], [TEAR, 0.35, 0.3], [30.95, 0.25, 0.25], [37.15, 0.35, 1.2]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

const DUSK: Atmos = { shadows: true, mood: "dusk", sun: [0.55, 0.9, 0.7] }, NIGHT: Atmos = { shadows: true, mood: "night", sun: [-0.5, 1.0, 0.8] }, DAWN: Atmos = { shadows: true, mood: "golden", sun: [-0.8, 0.7, 0.6] };
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id === 10 || id === 11 ? NIGHT : id >= 25 ? DAWN : DUSK]));
export const DOF: Dof[] = [{ f: 0, cInf: 2.5 }];
export const dofAt = makeDof(DOF);
