// Timeline of "Never Look Under Seat 14B (Part 1)", timed to voice/words.json. Shot list and reasons: notes.md.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

//                  1  2     3     4     5    6     7    8      9     10    11    12    13     14    15     16     17    18    end
export const CUT = [0, 1.95, 4.12, 5.0, 7.1, 8.25, 9.25, 10.35, 12.6, 14.1, 15.4, 17.9, 18.95, 20.9, 21.95, 23.4, 24.25, 25.1, 26.1, 30.0];
export const TOTAL = Math.round(CUT[CUT.length - 1] * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);
/** moments that picture and sound share */
export const GRAB = 0.42, PULL = 0.62, OPEN = 4.42, TURN = 7.5, JACKET = 13.05, DOWN = 13.75, HEAD = 18.2, OUT = 21.95, CLICK1 = 23.72, CLICK2 = 24.57, RISE = 25.3, FALL = 26.25, CARD = 27.0;

const c = (i: number) => [CUT[i - 1], CUT[i]] as const, one = (i: number, a: Parameters<typeof settled>[0], b: Partial<Parameters<typeof settled>[0]>, o = {}): Key[] => [settled(a, { ...a, ...b }, ...c(i), o)];
const M: V3 = [-0.45, 1.36, 0.1], G: V3 = [0.45, 1.36, 0.1], INS = (i: number) => one(i, { look: [-0.45, 1.3, 0], az: -0.35, el: 0.02, d: 4 }, { d: 3.7 }, { drift: 1 });
const FLOOR = { look: [-0.45, 0.24, 0.2] as V3, az: 0.12, el: 0.16, d: 2.1 };
export const CAMS: Record<number, Key[]> = {
  1: one(1, FLOOR, { d: 1.95 }),
  2: one(2, { look: [0, 1.5, 0], az: 0.62, el: 0.12, d: 37 }, { d: 31, az: 0.52 }, { drift: 1 }),
  3: one(3, { look: [-0.12, 1.2, 0], az: -0.12, el: 0.02, d: 4.3 }, { d: 4.1 }, { drift: 1 }),
  4: INS(4),
  5: one(5, { look: M, az: 0.14, el: 0, d: 2.2 }, { d: 2.0 }, { drift: 1 }),
  6: one(6, { look: [0.42, 1.12, 0.1], az: -0.3, el: 0.04, d: 3.1 }, { d: 2.95 }, { drift: 1 }),
  7: one(7, { look: [0.0, 1.05, 0.1], az: -0.42, el: 0.12, d: 4.9 }, { d: 4.7 }, { drift: 1 }),
  8: one(8, { look: [0.45, 1.4, 0.1], az: -0.06, el: 0, d: 2.3 }, { d: 1.75, look: [0.45, 1.36, 0.1] }, { at: 10.95, dur: 1.1 }),
  9: one(9, { look: [0, 1.15, 0.1], az: 0.1, el: 0, d: 4.3 }, { d: 3.9 }, { at: JACKET }),
  10: INS(10), 11: INS(11),
  12: one(12, { look: [0.3, 1.36, 0.1], az: 0.1, el: -0.02, d: 2.7 }, { d: 2.5 }, { drift: 1 }),
  13: one(13, { look: G, az: -0.1, el: -0.03, d: 2.0 }, { d: 1.85, look: [0.45, 1.34, 0.1] }, { drift: 1 }),
  14: one(14, { look: [-0.38, 1.38, 0.1], az: 0.16, el: 0, d: 2.5 }, { d: 2.3 }, { drift: 1 }),
  15: one(15, { look: [0, 1.3, 0], az: 0, el: 0.02, d: 4.2 }, { d: 3.9 }, { drift: 1 }),
  16: INS(16), 17: INS(17),
  18: one(18, { look: [0, 1.25, 0], az: 0, el: 0.02, d: 4.8 }, { look: [0, 1.32, 0] }, { drift: 1 }),
  19: one(19, { ...FLOOR, d: 2.15 }, { d: 2.0 }, { drift: 1 }),
};
export const KICKS: [number, number][] = [];
export const TRANS: Record<number, Trans> = { 2: { kind: "pull" }, 6: { kind: "whip", dir: 1 }, 19: { kind: "drop" } };
export const FAST: [number, number][] = [];
export const SHAKES: [number, number, number?][] = [[OUT, 0.5, 0.35], [CLICK1, 0.3, 0.2], [CLICK2, 0.3, 0.2]];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

const LIT: Atmos = { shadows: true, mood: "dusk", sun: [-0.45, 1.0, 0.95] }, NIGHT: Atmos = { shadows: true, mood: "night", sun: [-0.7, 0.8, 0.6] };
export const DARK = [15, 16, 17, 18, 19];
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id === 2 || DARK.includes(id) ? NIGHT : LIT]));
export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
