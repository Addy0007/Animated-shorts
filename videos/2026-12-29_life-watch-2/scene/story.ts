// Timeline of "Never Steal From a Sleeping Man (Part 2)", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
import { BANK, ST } from "../../../src/library/environments/timeplaces";
export { FPS };
export type { V3, ShotDef };

//                  1  2     3     4     5     6     7    8     9     10    11     12     13     14     15     16    17    18     19     20    21    22     23    24     25    26     27    28
export const CUT = [0, 1.75, 3.25, 5.05, 6.55, 7.95, 9.5, 12.1, 14.2, 15.7, 17.25, 19.55, 20.45, 22.75, 23.95, 25.6, 27.1, 28.85, 30.25, 31.8, 33.2, 33.65, 34.1, 34.55, 35.05, 37.15, 38.6, 39.6, 41.0];
export const TOTAL = Math.round(CUT[CUT.length - 1] * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that the picture and the sound share */
export const EYES = 4.22, SNATCH = 5.14, OFFT = 7.42, REVEAL = 10.72, BAIT = 19.68, STAMP = 24.72, COAT = 29.72, SIT = 31.3, WINK = 40.25;

const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
const INSERT = (i: number, az = 0.75, el = 0.03): Key[] => [settled({ look: o(ST, 0, 1.6, -2), az, el, d: 6 }, { look: o(ST, 0, 1.6, -2), az, el, d: 5.6 }, ...c(i), { drift: 1 })];
const LAPSE = (i: number): Key[] => [settled({ look: o(ST, 0.44, 1.1, -1.4), az: -0.06, el: 0, d: 3.1 - 0.12 * (i - 21) }, { look: o(ST, 0.44, 1.1, -1.4), az: -0.06, el: 0, d: 3.02 - 0.12 * (i - 21) }, ...c(i), { drift: 1 })];
export const CAMS: Record<number, Key[]> = {
  1: [settled({ look: o(ST, 0, 1.3, -1.2), az: 0.1, el: -0.04, d: 5.0 }, { look: o(ST, -0.1, 1.22, -1.2), az: 0.06, el: -0.02, d: 4.0 }, ...c(1), { drift: 1 })],
  2: INSERT(2),
  3: [settled({ look: o(ST, 0.42, 1.34, -1.4), az: -0.06, el: 0, d: 2.9 }, { look: o(ST, 0.42, 1.38, -1.4), az: -0.06, el: 0, d: 2.2 }, ...c(3), { at: EYES - 0.1, dur: 0.35 })],
  4: [settled({ look: o(ST, 0.02, 1.2, -1.2), az: -0.14, el: 0, d: 4.3 }, { look: o(ST, 0.06, 1.24, -1.2), az: -0.1, el: 0, d: 3.8 }, ...c(4))],
  5: [settled({ look: o(ST, 0.36, 1.28, -1.4), az: 0.2, el: -0.03, d: 3.3 }, { look: o(ST, 0.36, 1.3, -1.4), az: 0.16, el: -0.03, d: 3.0 }, ...c(5))],
  6: [settled({ look: o(ST, 0.04, 1.2, -1.2), az: 0.28, el: 0.01, d: 4.9 }, { look: o(ST, 0.04, 1.2, -1.2), az: 0.24, el: 0.01, d: 4.5 }, ...c(6))],
  7: [settled({ look: o(ST, 0.02, 1.2, -1.0), az: -0.2, el: -0.06, d: 5.1 }, { look: o(ST, 0.1, 1.3, -1.0), az: -0.16, el: -0.08, d: 4.5 }, ...c(7), { at: REVEAL })],
  8: [settled({ look: o(BANK, 0, 1.5, -1.4), az: 0.06, el: -0.03, d: 6.8 }, { look: o(BANK, 0, 1.12, -0.8), az: 0.03, el: -0.02, d: 4.6 }, ...c(8), { at: 13.3, dur: 0.6 })],
  9: INSERT(9, -0.6),
  10: [settled({ look: o(BANK, 0, 1.25, -0.8), az: -0.22, el: -0.05, d: 5.3 }, { look: o(BANK, 0, 1.28, -0.8), az: -0.18, el: -0.05, d: 4.9 }, ...c(10))],
  11: [settled({ look: o(ST, 0.38, 1.25, -1.4), az: 0.1, el: 0.02, d: 3.1 }, { look: o(ST, 0.38, 1.25, -1.4), az: 0.08, el: 0.02, d: 3.5 }, ...c(11), { drift: 1 })],
  12: [settled({ look: o(ST, 0.36, 1.3, -1.6), az: 0.02, el: 0.05, d: 6.0 }, { look: o(ST, 0.36, 1.3, -1.6), az: 0.02, el: 0.05, d: 5.7 }, ...c(12), { drift: 1 })],
  13: [settled({ look: o(ST, 0, 1.3, -0.6), az: 0.42, el: -0.03, d: 5.6 }, { look: o(ST, 0, 1.25, -0.6), az: 0.36, el: -0.03, d: 5.0 }, ...c(13))],
  14: [settled({ look: o(ST, 0, 1.08, -0.6), az: -0.35, el: 0, d: 2.7 }, { look: o(ST, 0, 1.1, -0.6), az: -0.32, el: 0, d: 2.4 }, ...c(14), { drift: 1 })],
  15: INSERT(15, -0.75),
  16: [settled({ look: o(ST, 0.42, 1.52, -0.9), az: 0.12, el: -0.06, d: 3.3 }, { look: o(ST, 0.42, 1.54, -0.9), az: 0.1, el: -0.06, d: 3.0 }, ...c(16))],
  17: INSERT(17, 0.6),
  18: [settled({ look: o(ST, 0, 1.25, -0.6), az: 0.1, el: 0, d: 4.7 }, { look: o(ST, 0, 1.2, -0.6), az: 0.08, el: 0, d: 4.2 }, ...c(18), { at: COAT })],
  19: [settled({ look: o(ST, 0.4, 1.3, -1.3), az: 0.2, el: 0.03, d: 5.8 }, { look: o(ST, 0.4, 1.25, -1.3), az: 0.16, el: 0.03, d: 5.3 }, ...c(19))],
  20: [settled({ look: o(ST, 0.44, 1.1, -1.4), az: -0.06, el: 0, d: 3.4 }, { look: o(ST, 0.44, 1.1, -1.4), az: -0.06, el: 0, d: 3.1 }, ...c(20), { at: 32.5 })],
  21: LAPSE(21), 22: LAPSE(22), 23: LAPSE(23), 24: LAPSE(24),
  25: [settled({ look: o(ST, 0.1, 1.25, -1.3), az: 0.14, el: 0.04, d: 6.4 }, { look: o(ST, 0.05, 1.15, -1.3), az: 0.08, el: 0.04, d: 5.4 }, ...c(25), { at: 36.5 })],
  26: INSERT(26, -0.7),
  27: [settled({ look: o(ST, 0.0, 1.1, -1.2), az: 0.12, el: 0, d: 4.5 }, { look: o(ST, 0.0, 1.1, -1.2), az: 0.08, el: 0, d: 4.2 }, ...c(27), { drift: 1 })],
  28: [settled({ look: o(ST, 0.4, 1.08, -1.4), az: -0.06, el: 0, d: 2.9 }, { look: o(ST, 0.44, 1.12, -1.4), az: -0.06, el: 0, d: 2.2 }, ...c(28), { at: WINK - 0.05, dur: 0.35 })],
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 8: { kind: "whip", dir: 1 }, 13: { kind: "whip", dir: -1 }, 25: { kind: "pull" } };
export const FAST: [number, number][] = []; // none: motion blur smeared the faces (user rule: no visible blur)
export const SHAKES: [number, number, number?][] = [[SNATCH, 0.45, 0.35], [REVEAL, 0.5, 0.35], [BAIT, 0.35, 0.3], [STAMP, 0.6, 0.35], [SIT, 0.4, 0.3]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

const DUSK: Atmos = { shadows: true, mood: "dusk", sun: [0.55, 0.9, 0.7] }, DAY: Atmos = { shadows: true, mood: "day", sun: [-0.62, 0.95, 0.6] }, GOLD: Atmos = { shadows: true, mood: "golden", sun: [-0.8, 0.7, 0.6] }, NIGHT: Atmos = { shadows: true, mood: "night", sun: [-0.5, 1.0, 0.8] };
/** 21-24: years go by on the bench, one light each */
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id === 8 || id === 10 || id === 21 ? DAY : id === 22 || id === 24 ? NIGHT : id === 23 ? GOLD : DUSK]));
export const DOF: Dof[] = [{ f: 0, cInf: 2.5 }];
export const dofAt = makeDof(DOF);
