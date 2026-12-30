// Timeline of "Seat 14A Got the Same Note (Part 2)", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

//                  1  2     3     4     5     6    7    8      9     10    11    12     13    14    15    16    17    18    19    20    21    end
export const CUT = [0, 1.75, 3.35, 4.42, 5.35, 7.3, 8.9, 11.95, 12.9, 14.9, 17.4, 19.05, 20.7, 23.0, 26.0, 27.5, 29.7, 31.5, 33.2, 36.0, 37.7, 40.0];
export const TOTAL = Math.round(CUT[CUT.length - 1] * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that picture and sound share */
export const ON = 3.35, WHAT = 6.05, QMARK = 10.0, SAME = 15.6, DING = 21.2, HELLO = 23.76, FROZEN = 25.0, BANG = 28.0, KICK = 28.6, TILT = 38.2, BLACK = 39.6;

const c = (i: number) => [CUT[i - 1], CUT[i]] as const, one = (i: number, a: Parameters<typeof settled>[0], b: Partial<Parameters<typeof settled>[0]>, o = {}): Key[] => [settled(a, { ...a, ...b }, ...c(i), o)];
const INS = (i: number) => one(i, { look: [-0.45, 1.3, 0], az: -0.35, el: 0.02, d: 4 }, { d: 3.7 }, { drift: 1 }), TWO = { look: [0, 1.22, 0.3] as V3, az: 0, el: 0.02, d: 5.0 };
export const CAMS: Record<number, Key[]> = {
  1: INS(1),
  2: one(2, { look: [0, 1.32, 0], az: 0, el: 0.02, d: 4.8 }, { d: 4.4 }, { drift: 1 }),
  3: one(3, TWO, { d: 4.7 }, { drift: 1 }),
  4: INS(4),
  5: one(5, { ...TWO, d: 4.8 }, { d: 4.3, look: [0, 1.28, 0.3] }, { at: WHAT }),
  6: one(6, { look: [0.55, 1.5, 0.3], az: -0.14, el: -0.03, d: 2.6 }, { d: 2.4 }, { drift: 1 }),
  7: INS(7),
  8: one(8, { look: [-0.55, 1.5, 0.3], az: -0.12, el: -0.03, d: 2.6 }, { d: 2.45 }, { drift: 1 }),
  9: INS(9),
  10: one(10, { ...TWO, az: -0.12, d: 4.7 }, { d: 3.6, look: [0.3, 1.32, 0.3] }, { at: SAME - 0.1 }),
  11: one(11, { ...TWO, az: -0.08, d: 5.1 }, { d: 4.75 }, { drift: 1 }),
  12: one(12, { look: [-0.55, 1.5, 0.3], az: 0.05, el: 0, d: 2.9 }, { d: 2.0, look: [-0.55, 1.5, 0.3] }, { at: 19.2, dur: 0.9 }),
  13: INS(13),
  14: one(14, { ...TWO, el: 0.2, d: 5.4 }, { d: 4.2, el: 0.12, look: [0, 1.3, 0.3] }, { at: 24.7, dur: 0.6 }),
  15: one(15, { look: [-1.25, 1.2, 0], az: 0.05, el: 0.0, d: 5.2 }, { d: 5.6 }, { drift: 1 }),
  16: one(16, { look: [0, 1.15, -1.5], az: 0.12, el: -0.03, d: 4.6 }, { d: 4.0, look: [0, 1.25, -1.5] }, { at: KICK }),
  17: one(17, { look: [0.05, 1.0, -0.6], az: 0.16, el: 0.12, d: 3.9 }, { d: 2.7, look: [-0.05, 0.8, -0.4] }, { at: 29.95 }),
  18: one(18, { look: [0, 6.0, 0], az: 0, el: -0.06, d: 8.6 }, { d: 10.2 }, { drift: 1 }),
  19: one(19, { look: [0.4, 1.0, -1.2], az: -0.1, el: 0.2, d: 2.4 }, { d: 2.2 }, { drift: 1 }),
  20: one(20, { look: [0, 1.28, -0.5], az: 0, el: 0, d: 4.2 }, { d: 3.8 }, { drift: 1 }),
  21: one(21, { look: [0, 1.28, -0.5], az: 0, el: 0, d: 3.9, roll: 0 }, { d: 4.3, roll: 0.5 }, { at: TILT, dur: 1.2, drift: 0.02 }),
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 7: { kind: "into" }, 15: { kind: "whip", dir: -1 }, 18: { kind: "whip", dir: 1 } };
export const FAST: [number, number][] = [];
export const SHAKES: [number, number, number?][] = [[ON, 0.4, 0.3], [BANG, 0.5, 0.3], [KICK, 0.9, 0.5], [TILT, 0.6, 1.4]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

const LIT: Atmos = { shadows: true, mood: "dusk", sun: [-0.45, 1.0, 0.95] }, NIGHT: Atmos = { shadows: true, mood: "night", sun: [-0.7, 0.8, 0.6] };
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id === 2 || id === 18 ? NIGHT : LIT]));
export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
