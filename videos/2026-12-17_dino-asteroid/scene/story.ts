// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras and depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, dolly, pushK, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1400; // 46.7 s
//            1 hook  2 space 3 city 4 hit 5 soot 6 study 7 cheer 8 king 9 shrew 10 party 11 you 12 lab 13 left 14 window 15 sandwich
const CUTS = [0, 120, 190, 222, 291, 425, 490, 577, 655, 822, 918, 995, 1120, 1225, 1320, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const { shotAt, layersAt } = makeTimeline(SHOTS);

// far-apart sets (metres); the prehistoric valley is the origin
export const SPACE: V3 = [5000, 0, 0];
export const IMPACT: V3 = [-5000, 0, 0];
export const LAB: V3 = [0, 0, -5000];
export const HOME: V3 = [0, 0, 5000];

// story beats (s), from the word timings
export const MISS = 1.4;      // asteroid streaks past ("missed")
export const HIT = 7.72;      // impact ("Mexico")
export const OIL = 10.26, SOOT = 11.59, DARK = 12.36;
export const SAFE = 15.44;    // "anywhere": the rock lands in the sea instead
export const KING = 20.0;
export const STOMP = 24.5;    // T-Rex foot next to the shrew ("Still")
export const POOF_YOU = 31.62;
export const SHEET = 34.45, SMART = 35.13;
export const POOF_REX = 39.25; // T-Rex turns into a pigeon ("left")
export const TAP = 45.0;       // pigeon taps the glass ("sandwich")

type S = (f: number) => { pos: V3; look: V3; fov?: number };
const push = (pos: V3, look: V3, f0: number, rate = 0.0012, fov = 40): S => (f) => dolly(pos, look, pushK(f, f0, rate), { fov });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const at = (o: V3, pos: V3, look: V3, f0: number, rate?: number, fov?: number) => push(add(o, pos), add(o, look), f0, rate, fov);

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: push([1.2, 2.3, 17], [0.7, 1.75, 0], 0, 0.001) }],
  2: [{ f: 120, s: at(SPACE, [0, 1, 44], [0, 0, 0], 120, 0.0016) }],
  3: [{ f: 190, s: at(SPACE, [60, 0, 28], [60, 0.4, 0], 190, 0.002) }],
  4: [{ f: 222, s: at(IMPACT, [0, 3.5, 34], [0, 9, -40], 222, 0.0008) }],
  5: [{ f: 291, s: at(IMPACT, [0, 8, 70], [0, 24, -60], 291, 0.0012) }],
  6: [{ f: 425, s: at(SPACE, [0, 0, 36], [0, 0, 0], 425, 0.0012) }],
  7: [{ f: 490, s: push([0.3, 2.4, 17.5], [0.5, 1.7, -2], 490, 0.0012) }],
  8: [{ f: 577, s: push([2.9, 2.7, 5.6], [2.1, 2.1, 0], 577, 0.0016) }],
  9: [{ f: 655, s: push([4.45, 0.24, 4.1], [3.95, 0.16, 2.6], 655, 0.0012, 46) }],
  10: [{ f: 822, s: push([-0.3, 2.6, 17.5], [0.4, 1.8, -3], 822, 0.0012) }],
  11: [{ f: 918, s: at(HOME, [0.4, 1.5, 4.2], [0, 1.25, 0], 918, 0.0014) }],
  12: [{ f: 995, s: at(LAB, [0.25, 1.45, 5.0], [0.12, 1.2, 0], 995, 0.0012) }],
  13: [{ f: 1120, s: push([1.2, 2.3, 17], [0.7, 1.75, 0], 1120, 0.0006) }, { f: 1182, dur: 20, s: push([1.9, 0.55, 3.0], [1.75, 0.2, 0], 1182, 0.0014) }],
  14: [{ f: 1225, s: at(HOME, [0.15, 1.4, 1.3], [0, 1.2, -2.4], 1225, 0.0016) }],
  15: [{ f: 1320, s: at(HOME, [-0.05, 1.22, -0.75], [0, 1.08, -2.4], 1320, 0.0024) }],
};
export const KICKS: [number, number][] = [[MISS + 0.15, 0.6], [HIT, 2.2], [HIT + 0.4, 1.2], [KING, 0.8], [STOMP, 1.6], [POOF_YOU, 0.6], [POOF_REX, 0.8], [TAP, 0.5], [TAP + 0.35, 0.5]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 4 }, { f: 120, cInf: 0 }, { f: 577, cInf: 6 }, { f: 655, cInf: 8 }, { f: 822, cInf: 3 }, { f: 918, cInf: 6 }, { f: 1120, cInf: 4 }, { f: 1225, cInf: 6 }];
export const dofAt = makeDof(DOF);
export const XFADE: Record<number, number> = {};
