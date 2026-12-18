// Timeline: shots timed to voice/words.json + measured speech spans (frame = time x 30), cameras and depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, dolly, pushK, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1400; // 46.7 s
//            1 wake green  2 1%  3 parking  4 leafy bodies  5 sunbathe  6 office  7 cloudy  8 winter  9 rain  10 bills  11 mower
const CUTS = [0, 132, 279, 432, 609, 708, 837, 969, 1092, 1197, 1299, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const { shotAt, layersAt } = makeTimeline(SHOTS);

// far-apart sets (metres); the bedroom is the origin
export const ROOM: V3 = [0, 0, 0];
export const FIELD: V3 = [5000, 0, 0];
export const PARK: V3 = [0, 0, -5000];
export const OFFICE: V3 = [-5000, 0, 0];

// story beats (s)
export const GREEN_AT = 1.3;     // "green": the skin turns
export const PCT = 6.1;          // "one percent": battery pops in
export const SHEET = 12.8;       // "a few parking spaces": the green skin sheet unfurls
export const CRISIS = 30.2;      // "Energy crisis": battery low
export const DIET = 37.7;        // "diet day"
export const BILL = 41.3;        // "grocery bills": receipt
export const MOWER = 43.4;       // mower rolls in from the left
export const CUT = 45.3;         // the blades reach the leaf wings

type S = (f: number) => { pos: V3; look: V3; fov?: number };
const push = (pos: V3, look: V3, f0: number, rate = 0.0012, fov = 40): S => (f) => dolly(pos, look, pushK(f, f0, rate), { fov });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const at = (o: V3, pos: V3, look: V3, f0: number, rate?: number, fov?: number) => push(add(o, pos), add(o, look), f0, rate, fov);

export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: at(ROOM, [0.2, 1.7, 4.0], [0, 1.9, -2], 0, 0.0012) }],
  2: [{ f: 132, s: at(FIELD, [0, 2.6, 9], [0, 3.0, -2], 132, 0.0008) }],
  3: [{ f: 279, s: at(PARK, [0, 9.5, 11], [0, 0.4, -0.8], 279, 0.0008) }],
  4: [{ f: 432, s: at(FIELD, [0, 2.2, 9.5], [0, 2.2, -3], 432, 0.001) }],
  5: [{ f: 609, s: at(FIELD, [1.6, 1.7, 6.4], [0, 2.2, -2], 609, 0.0012) }],
  6: [{ f: 708, s: at(OFFICE, [0, 2.4, 8.6], [0, 2.1, -1.5], 708, 0.0009) }],
  7: [{ f: 837, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 837, 0.0008) }],
  8: [{ f: 969, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 969, 0.0008) }],
  9: [{ f: 1092, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 1092, 0.0008) }],
  10: [{ f: 1197, s: at(FIELD, [0.5, 1.9, 5.0], [0, 2.0, -1], 1197, 0.0012) }],
  11: [{ f: 1299, s: at(FIELD, [0.2, 1.7, 5.8], [0, 1.9, -1], 1299, 0.0005) }],
};
export const KICKS: [number, number][] = [[GREEN_AT, 0.8], [PCT, 0.5], [SHEET, 0.6], [CRISIS, 0.6], [CUT, 1.4]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 3 }, { f: 132, cInf: 0 }, { f: 279, cInf: 0 }, { f: 432, cInf: 0 }, { f: 609, cInf: 3 }, { f: 708, cInf: 3 }, { f: 837, cInf: 0 }, { f: 1197, cInf: 4 }];
export const dofAt = makeDof(DOF);
export const XFADE: Record<number, number> = {};
