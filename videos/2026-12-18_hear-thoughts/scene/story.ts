// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras and depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, dolly, pushK, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1320; // 44 s
//            1 loud head  2 street  3 bus  4 office  5 mum  6 dad  7 date  8 truth  9 awkward  10 nobody  11 quiet
const CUTS = [0, 99, 204, 324, 486, 693, 816, 993, 1086, 1206, 1275, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const { shotAt, layersAt } = makeTimeline(SHOTS);

// far-apart sets (metres); the bedroom is the origin
export const ROOM: V3 = [0, 0, 0];
export const BUS: V3 = [5000, 0, 0];
export const OFFICE: V3 = [-5000, 0, 0];
export const DINE: V3 = [0, 0, -5000];
export const DATE: V3 = [0, 0, 5000];
export const STREET: V3 = [-5000, 0, 5000];

// story beats (s), from the word timings
export const WAKE = 0.45;       // eyes open: the noise hits
export const BULB = 35.3;       // "truth": the light bulb
export const AWKWARD = 38.0;    // everyone squirms
export const NOBODY = 40.3;     // bubbles flip to their own business

type S = (f: number) => { pos: V3; look: V3; fov?: number };
const push = (pos: V3, look: V3, f0: number, rate = 0.0012, fov = 40): S => (f) => dolly(pos, look, pushK(f, f0, rate), { fov });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const at = (o: V3, pos: V3, look: V3, f0: number, rate?: number, fov?: number) => push(add(o, pos), add(o, look), f0, rate, fov);

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: at(ROOM, [0.1, 1.8, 4.8], [0, 2.0, -2], 0, 0.0010) }],
  2: [{ f: 99, s: at(STREET, [0, 2.0, 9], [0, 2.0, -3], 99, 0.0009) }],
  3: [{ f: 204, s: at(BUS, [0.1, 2.3, 8.6], [0, 2.5, -1], 204, 0.0010) }],
  4: [{ f: 324, s: at(OFFICE, [0, 2.4, 8.6], [0, 2.0, -1.5], 324, 0.0008) }],
  5: [{ f: 486, s: at(DINE, [-0.3, 1.9, 4.6], [-0.8, 1.55, -1.6], 486, 0.0012) }],
  6: [{ f: 693, s: at(DINE, [0.5, 1.9, 4.6], [0.85, 1.55, -1.6], 693, 0.0012) }],
  7: [{ f: 816, s: at(DATE, [0.3, 1.9, 4.6], [0.2, 1.55, -1.5], 816, 0.0012) }],
  8: [{ f: 993, s: at(ROOM, [0.2, 1.7, 4.0], [0, 1.9, -2], 993, 0.0012) }],
  9: [{ f: 1086, s: at(STREET, [-1.0, 2.0, 8], [0.3, 2.0, -3], 1086, 0.001) }],
  10: [{ f: 1206, s: at(STREET, [1.1, 2.0, 8], [-0.3, 2.0, -3], 1206, 0.001) }],
  11: [{ f: 1275, s: at(ROOM, [0.1, 1.8, 4.8], [0, 2.0, -2], 1275, 0.0004) }],
};
export const KICKS: [number, number][] = [[WAKE, 1.2], [1.4, 0.7], [2.2, 0.7], [BULB, 0.6]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 3 }, { f: 99, cInf: 0 }, { f: 204, cInf: 3 }, { f: 486, cInf: 5 }, { f: 993, cInf: 3 }, { f: 1086, cInf: 0 }, { f: 1275, cInf: 3 }];
export const dofAt = makeDof(DOF);
export const XFADE: Record<number, number> = {};
