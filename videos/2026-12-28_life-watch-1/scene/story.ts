// Timeline of "What If Your Watch Was Your Life? (Part 1)", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
import { BANK, DOOR, NURS, ST } from "../../../src/library/environments/timeplaces";
export { FPS };
export type { V3, ShotDef };

//                  1  2     3    4    5     6     7      8     9     10    11    12     13    14     15    16    17     18     19     20    21     22     23     24    25    26
/** The opening line was made longer after the video was finished: every time in this folder is story time = video time - OPEN. */
export const OPEN = 31 / FPS;
export const CUT = [-OPEN, 1.75, 3.5, 5.3, 6.85, 8.85, 10.85, 13.5, 15.1, 16.8, 18.55, 19.25, 20.3, 22.65, 25.3, 25.9, 26.45, 28.95, 29.75, 30.9, 32.65, 34.15, 35.25, 36.1, 37.0, 38.65, 41.0];
const LOCAL: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS))), OF = Math.round(OPEN * FPS);
export const SHOTS: ShotDef[] = LOCAL.map((s) => ({ ...s, a: s.a + OF, b: s.b + OF }));
export const TOTAL = SHOTS[SHOTS.length - 1].b;
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that the picture and the sound share */
export const TIMER = 1.63 - OPEN, BUMP = 17.62, GRAB = 33.3, ZERO = 37.6;

const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
const INSERT = (i: number, az = 0.75): Key[] => [settled({ look: o(ST, 0, 1.6, -2), az, d: 6 }, { look: o(ST, 0, 1.6, -2), az, d: 5.6 }, ...c(i), { drift: 1 })];
export const CAMS: Record<number, Key[]> = {
  1: [settled({ look: o(NURS, 0.05, 1.02, -0.5), az: 0.14, el: 0.05, d: 4.0 }, { look: o(NURS, 0.12, 1.04, -0.5), az: 0.08, el: 0.05, d: 3.4 }, -OPEN, TIMER, { drift: 1 }),
    { ...settled({ look: o(NURS, 0, 1.6, -2), az: 0.2, d: 6 }, { look: o(NURS, 0, 1.6, -2), az: 0.2, d: 5.6 }, TIMER, CUT[1], { drift: 1 }), f: Math.round(TIMER * FPS), cut: true }],
  2: [settled({ look: o(ST, 0.26, 1.25, -2.0), az: 0.03, el: 0.02, d: 7.2 }, { look: o(ST, 0.28, 1.35, -2.2), az: 0.02, el: 0.02, d: 6.5 }, ...c(2), { at: 2.35, dur: 0.6 })],
  3: [settled({ look: o(ST, -0.1, 1.3, -1.2), az: -0.12, el: 0.03, d: 5.6 }, { look: o(ST, -0.1, 1.32, -1.2), az: -0.06, el: 0.03, d: 5.1 }, ...c(3))],
  4: [settled({ look: o(ST, 0.36, 0.98, -0.8), az: -0.28, el: 0.04, d: 3.7 }, { look: o(ST, 0.42, 1.0, -0.8), az: -0.24, el: 0.04, d: 3.2 }, ...c(4))],
  5: [settled({ look: o(ST, 0, 1.12, -0.3), az: 0.12, el: 0, d: 3.1 }, { look: o(ST, 0, 1.14, -0.3), az: 0.08, el: 0, d: 2.8 }, ...c(5))],
  6: [settled({ look: o(DOOR, 0, 1.22, -0.9), az: -0.1, el: 0.03, d: 5.3 }, { look: o(DOOR, 0, 1.22, -0.9), az: -0.05, el: 0.03, d: 4.8 }, ...c(6), { at: 9.75 })],
  7: [settled({ look: o(BANK, 0, 1.95, -1.6), az: 0.05, el: -0.06, d: 8.6 }, { look: o(BANK, 0, 1.12, -0.8), az: 0.02, el: -0.02, d: 4.6 }, ...c(7), { at: 12.25, dur: 0.65 })],
  8: [settled({ look: o(BANK, 0.1, 1.22, -0.5), az: 0.12, el: 0, d: 4.5 }, { look: o(BANK, 0.1, 1.22, -0.5), az: 0.08, el: 0, d: 4.1 }, ...c(8), { at: 14.2 })],
  9: INSERT(9),
  10: [settled({ look: o(ST, 0, 1.2, -0.7), az: 0.16, el: 0.02, d: 5.4 }, { look: o(ST, 0, 1.2, -0.7), az: 0.12, el: 0.02, d: 5.0 }, ...c(10))],
  11: [settled({ look: o(ST, 0.05, 1.05, -0.7), az: -0.5, el: 0, d: 2.7 }, { look: o(ST, 0.05, 1.08, -0.7), az: -0.5, el: 0, d: 2.4 }, ...c(11), { drift: 1 })],
  12: INSERT(12, -0.7),
  13: [settled({ look: o(ST, 0, 1.3, -0.8), az: 0.42, el: -0.03, d: 5.5 }, { look: o(ST, 0, 1.3, -0.8), az: 0.36, el: -0.03, d: 5.0 }, ...c(13), { at: 21.5 })],
  14: [settled({ look: o(ST, 0, 1.25, -0.8), az: -0.4, el: 0.02, d: 5.3 }, { look: o(ST, -0.42, 1.32, -0.8), az: -0.34, el: 0.02, d: 3.0 }, ...c(14), { at: 24.1, dur: 0.7 })],
  15: [settled({ look: o(ST, 0, 1.3, -1), az: 0.6, el: 0, d: 5.0 }, { look: o(ST, 0, 1.3, -1), az: 0.6, el: 0, d: 4.7 }, ...c(15), { drift: 1 })],
  16: INSERT(16, -0.7),
  17: [settled({ look: o(ST, 0.15, 1.3, -1.3), az: 0.14, el: 0.04, d: 7.3 }, { look: o(ST, 0.1, 1.15, -1.3), az: 0.08, el: 0.04, d: 5.8 }, ...c(17), { at: 27.45 })],
  18: [settled({ look: o(ST, 0.42, 1.32, -1.4), az: -0.12, el: 0, d: 3.2 }, { look: o(ST, 0.42, 1.32, -1.4), az: -0.1, el: 0, d: 2.9 }, ...c(18), { drift: 1 })],
  19: INSERT(19),
  20: [settled({ look: o(ST, 0.04, 1.12, -1.2), az: 0.2, el: 0, d: 4.5 }, { look: o(ST, 0.04, 1.13, -1.2), az: 0.16, el: 0, d: 4.1 }, ...c(20))],
  21: [settled({ look: o(ST, -0.02, 1.12, -1.2), az: 0.02, el: 0.02, d: 4.6 }, { look: o(ST, -0.02, 1.12, -1.2), az: 0, el: 0.02, d: 3.9 }, ...c(21), { at: 33.2, dur: 0.5 })],
  22: [settled({ look: o(ST, -0.42, 1.1, -1.0), az: -0.1, el: 0, d: 2.9 }, { look: o(ST, -0.42, 1.12, -1.0), az: -0.1, el: 0, d: 2.6 }, ...c(22), { drift: 1 })],
  23: [settled({ look: o(ST, 0, 1.35, -1.2), az: 0.1, el: -0.05, d: 5.6 }, { look: o(ST, 0, 1.35, -1.2), az: 0.1, el: -0.05, d: 5.0 }, ...c(23), { drift: 1 })],
  24: INSERT(24, -0.6), 25: INSERT(25),
  26: [settled({ look: o(ST, 0.3, 1.25, -1.4), az: -0.08, el: 0, d: 3.9 }, { look: o(ST, 0.42, 1.36, -1.4), az: -0.04, el: 0, d: 2.5 }, ...c(26), { at: 39.1, dur: 1.1 })],
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 7: { kind: "drop", dir: -1 }, 17: { kind: "whip", dir: 1 }, 20: { kind: "pull" } };
export const FAST: [number, number][] = []; // none: motion blur smeared the faces (user rule: no visible blur)
export const SHAKES: [number, number, number?][] = [[BUMP, 0.5, 0.4], [GRAB + 0.05, 0.4, 0.4], [35.3, 0.45, 1.6]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, LOCAL, TRANS, FAST);
const shaken = withShake(cut.camAt, SHAKES);
export const camAt = (id: number, f: number) => shaken(id, f - OF), blurAt = (f: number) => cut.blurAt(f - OF);

const DAY: Atmos = { shadows: true, mood: "day", sun: [-0.62, 0.95, 0.6] }, IN: Atmos = { shadows: true, mood: "day", sun: [-0.45, 1.1, 0.75] }, GOLD: Atmos = { shadows: true, mood: "golden", sun: [-0.8, 0.7, 0.6] }, DUSK: Atmos = { shadows: true, mood: "dusk", sun: [0.55, 0.9, 0.7] };
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id === 1 || id === 6 ? IN : id <= 8 ? DAY : id <= 12 ? GOLD : DUSK]));
export const DOF: Dof[] = [{ f: 0, cInf: 2.5 }];
export const dofAt = makeDof(DOF);
