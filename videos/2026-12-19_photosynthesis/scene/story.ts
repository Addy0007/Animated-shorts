// Timeline: shots timed to voice/words.json + measured speech spans (frame = time x 30), cameras and depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, dolly, pushK, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const SHIFT = 3.6; // the spoken title question "What if humans could photosynthesize?" runs first; every beat below is in story time (t - SHIFT)
export const TOTAL = 1508; // 50.3 s
//            1 wake green  2 1%  3 parking  4 leafy bodies  5 sunbathe  6 office  7 cloudy  8 winter  9 rain  10 bills  11 mower
const CUTS = [0, 240, 387, 540, 717, 816, 945, 1077, 1200, 1305, 1407, TOTAL];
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
  1: [{ f: 0, s: at(FIELD, [0.3, 2.4, 8.2], [0, 3.0, -2], 0, 0.0008) }, { f: 108, cut: true, s: at(ROOM, [0.2, 1.7, 4.0], [0, 1.9, -2], 108, 0.0012) }],
  2: [{ f: 240, s: at(FIELD, [0, 2.6, 9], [0, 3.0, -2], 240, 0.0008) }],
  3: [{ f: 387, s: at(PARK, [0, 12.5, 15], [0, 0, 0.8], 387, 0.0006) }],
  4: [{ f: 540, s: at(FIELD, [0, 2.2, 9.5], [0, 2.2, -3], 540, 0.001) }],
  5: [{ f: 717, s: at(FIELD, [1.6, 1.7, 6.4], [0, 2.2, -2], 717, 0.0012) }],
  6: [{ f: 816, s: at(OFFICE, [0, 2.4, 8.6], [0, 2.1, -1.5], 816, 0.0009) }],
  7: [{ f: 945, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 945, 0.0008) }],
  8: [{ f: 1077, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 1077, 0.0008) }],
  9: [{ f: 1200, s: at(FIELD, [0, 2.2, 9.5], [0, 2.4, -3], 1200, 0.0008) }],
  10: [{ f: 1305, s: at(FIELD, [0.5, 1.9, 6.6], [0, 2.0, -1], 1305, 0.0008) }],
  11: [{ f: 1407, s: at(FIELD, [0.3, 1.7, 7.4], [0, 1.9, -1], 1407, 0.0004) }],
};
export const KICKS: [number, number][] = ([[GREEN_AT, 0.8], [PCT, 0.5], [SHEET, 0.6], [CRISIS, 0.6], [CUT, 1.4]] as [number, number][]).map(([a, b]) => [a + SHIFT, b]);
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 0 }, { f: 108, cInf: 3 }, { f: 240, cInf: 0 }, { f: 387, cInf: 0 }, { f: 540, cInf: 0 }, { f: 717, cInf: 3 }, { f: 816, cInf: 3 }, { f: 945, cInf: 0 }, { f: 1305, cInf: 4 }];
export const dofAt = makeDof(DOF);
export const XFADE: Record<number, number> = {};
