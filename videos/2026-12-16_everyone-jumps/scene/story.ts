// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras and depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, dolly, pushK, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1335; // 44.5 s
const CUTS = [0, 115, 236, 368, 566, 692, 799, 855, 936, 1030, 1168, 1246, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const { shotAt, layersAt } = makeTimeline(SHOTS);

// far-apart sets (metres)
export const SPACE: V3 = [5000, 0, 0];
export const SEA: V3 = [-5000, 0, 0];
export const LA: V3 = [0, 0, -5000];
export const BUS: V3 = [3.2, 0, 5000];
export const JUMP = 17.05, LAND = 27.45;
/** opening leaps: [take-off s, landing s, height m] */
export const HOPS: [number, number, number][] = [[0.25, 1.25, 0.8], [1.9, 3.25, 1.25]];

type S = (f: number) => { pos: V3; look: V3; fov?: number };
const push = (pos: V3, look: V3, f0: number, rate = 0.0012, fov = 40): S => (f) => dolly(pos, look, pushK(f, f0, rate), { fov });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const at = (o: V3, pos: V3, look: V3, f0: number, rate?: number, fov?: number) => push(add(o, pos), add(o, look), f0, rate, fov);

const HOOK = push([0, 2.3, 9.2], [0, 1.25, 0], 0, 0.0012);
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: HOOK }],
  2: [{ f: 115, s: push([0, 3.2, 8], [0, 1, -1], 115, 0) }, { f: 116, dur: 100, s: push([0, 12, 17], [0, 0, -5], 115, 0) }],
  3: [{ f: 236, s: at(LA, [0, 18, 34], [0, 0, -4], 236, 0) }, { f: 237, dur: 125, s: at(LA, [0, 80, 120], [0, 0, -25], 236, 0) }],
  4: [{ f: 368, s: push([0, 2.2, 8.5], [0, 1.35, 0], 368) }, { f: 421, cut: true, s: push([0.5, 1.9, 6.2], [0, 1.4, 0], 421) },
    { f: 489, cut: true, s: push([-0.3, 1.6, 4.6], [0, 1.35, 0], 489, 0.002) }, { f: 509, cut: true, s: push([0, 1.2, 10], [0, 2.0, 0], 509, 0) }],
  5: [{ f: 566, s: at(SPACE, [0, 2, 52], [0, -1, 0], 566, 0.0008) }],
  6: [{ f: 692, s: at(SEA, [12, 15, 72], [0, 8, 0], 692) }],
  7: [{ f: 799, s: push([0, 1.8, 10], [0, 1.7, 0], 799, 0.001) }],
  8: [{ f: 855, s: at(SPACE, [0, 2, 46], [0, -1, 0], 855) }],
  9: [{ f: 936, s: at(SPACE, [0, 0, 45], [0, -1, 0], 936) }],
  10: [{ f: 1030, s: push([2, 3.4, 9.5], [0, 1.1, -1], 1030) }, { f: 1100, cut: true, s: push([-0.4, 1.8, 5], [0, 1.35, 0], 1100, 0.0016) }],
  11: [{ f: 1168, s: at(BUS, [3, 9, 20], [-1.6, 0.3, 0], 1168, 0.0014) }],
  12: [{ f: 1246, s: push([0.6, 2.6, 2], [0, 1.5, -5], 1246, 0.002) }, { f: 1290, dur: 44, s: () => HOOK(0) }],
};
export const KICKS: [number, number][] = [[1.25, 0.7], [3.25, 1], [JUMP, 1], [LAND, 1.6]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 5 }, { f: 115, cInf: 0 }, { f: 368, cInf: 6 }, { f: 509, cInf: 0 }, { f: 1100, cInf: 6 }, { f: 1168, cInf: 0 }, { f: 1246, cInf: 5 }];
export const dofAt = makeDof(DOF);
export const XFADE: Record<number, number> = {};
