// Timeline: shots timed to voice/words.json (frame = time x 30). Sets: the 1955 living room (1, 5, 9), the newspaper (2, 3),
// the snowy village (4, 14), the air-defence control room (6-8, 10-13, 16), a modern living room (15).
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1086; // 36.2 s (voice ends 35.0 s)
//  1 kid reads  2 ad  3 typo  4 village  5 dials  6 red phone  7 picks up  8 alarm  9 kid asks  10 pause  11 HO HO HO
//  12 all phones  13 radar  14 sleigh + years  15 today  16 colonel
export const CUTS = [0, 2.2, 4.05, 6.2, 7.38, 8.75, 11.25, 13.05, 15.95, 18.9, 20.45, 23.0, 24.1, 27.25, 30.75, 33.25, 36.2].map((x) => Math.round(x * 30));
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const XFADE: Record<number, number> = { 14: 8, 15: 8 };
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// sets (metres)
export const HOME: V3 = [0, 0, 0];         // 1955 living room
export const TABLE: V3 = [0, 0, 500];      // newspaper on the breakfast table (top at y 0)
export const BASE: V3 = [3000, 0, 0];      // control room
export const SKY: V3 = [6000, 300, 0];     // sleigh above the village (ground 16 m below)
export const HERO: V3 = [6060, 284, 60];   // the kid's house in the village
export const MOD: V3 = [9000, 0, 0];       // modern living room

// story beats (s), from words.json
export const YEAR = 0.17, SANTA = 3.49, NUMBER = 4.35, TYPO = 5.46, REACH = 8.83, SECRET = 9.38;
export const PICK = 12.38, EMERG = 14.11, ATTACK = 15.26, ASK = 17.33, HO = 20.55, YES = 21.64, IAM = 22.34;
export const MORE = 23.04, RADAR = 25.57, SLEIGH = 26.56, SINCE = 28.11, SEVENTY = 29.81, LIVE = 32.95, HANG = 34.42;

const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * u * (u * (6 * u - 15) + 10); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** camera pose: look point, azimuth (rad, from +z toward +x), elevation, distance, fov */
type P = { t: number; look: V3; az: number; el: number; d: number; fov?: number };
/** camera through keyed poses (seconds); smootherstep between keys, distance log-interpolated, holds after the last */
const path = (keys: P[]) => (f: number) => {
  const t = f / FPS;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b === a ? 0 : sm((t - a.t) / (b.t - a.t)), m = (x: number, y: number) => x + (y - x) * u;
  const look: V3 = [m(a.look[0], b.look[0]), m(a.look[1], b.look[1]), m(a.look[2], b.look[2])];
  const az = m(a.az, b.az), el = m(a.el, b.el), d = a.d * Math.pow(b.d / a.d, u), fov = m(a.fov ?? 38, b.fov ?? 38);
  return { pos: add(look, [d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el)]), look, fov };
};
const at = (v: V3, x: number, y: number, z: number): V3 => [v[0] + x, v[1] + y, v[2] + z];
/** where the phone number sits on the newspaper (canvas 560, 880 of 800 x 1000 on a 0.8 x 1.0 m page) */
export const NUM: V3 = at(TABLE, 0.16, 0, 0.38);
type Q = [V3, number, number, number];   // look, az, el, dist
/** one shot: glide from pose a to pose b over the whole shot, optional extra pose at time t */
const go = (id: number, a: Q, b: Q, mid?: [number, Q], roll = 0): Key[] => {
  const t0 = CUTS[id - 1] / 30, t1 = CUTS[id] / 30, k = (t: number, [look, az, el, d]: Q): P => ({ t, look, az, el, d });
  // start a little before the cut and end a little after it, so the camera is already moving on the cut
  const p = path(mid ? [k(t0 - 0.5, a), k(mid[0], mid[1]), k(t1 + 0.5, b)] : [k(t0 - 0.7, a), k(t1 + 0.7, b)]);
  return [{ f: CUTS[id - 1], s: (f) => ({ ...p(f), roll }) }];
};
export const CAMS: Record<number, Key[]> = {
  1: go(1, [at(HOME, 0, 1.2, -1.2), -0.3, 0.1, 6.2], [at(HOME, 0, 1.12, -1.1), 0.1, 0.05, 3.7]),
  2: go(2, [at(TABLE, 0, 0, 0.02), 0.25, 1.05, 2.7], [at(TABLE, 0.14, 0, 0.24), 0, 1.25, 1.35], [3.35, [at(TABLE, 0.1, 0, 0.15), 0.1, 1.15, 1.9]], 0.05),
  3: go(3, [at(NUM, 0, 0, -0.08), 0.1, 1.2, 1.25], [at(NUM, 0.03, 0, -0.03), -0.1, 1.2, 0.85], [TYPO, [at(NUM, 0, 0, -0.05), 0, 1.2, 1.15]], -0.04),
  4: go(4, [at(HERO, 0.5, 5.5, 0), 0.5, 0.2, 38], [at(HERO, 0, 3.4, 1), 0.2, 0.09, 21]),
  5: go(5, [at(HOME, 0.2, 1.0, -0.95), 0.4, 0.02, 3.3], [at(HOME, 0.2, 1.0, -0.95), 0.1, 0.04, 2.7]),
  6: go(6, [at(BASE, 0.4, 1.02, 0.2), 0.5, 0.12, 1.3], [at(BASE, 0.1, 1.55, -0.6), 0.0, 0.03, 5.0], [9.5, [at(BASE, 0.4, 1.08, 0.2), 0.3, 0.1, 1.7]]),
  7: go(7, [at(BASE, 0.08, 1.45, -0.5), -0.35, 0.02, 3.6], [at(BASE, 0.05, 1.5, -0.5), -0.12, 0.02, 2.7]),
  8: go(8, [at(BASE, 0, 1.6, -0.6), 0.3, -0.06, 5.0], [at(BASE, 0, 1.55, -0.6), 0.12, -0.06, 3.1], undefined, 0.07),
  9: go(9, [at(HOME, 0.05, 1.12, -0.95), -0.3, 0.02, 3.0], [at(HOME, 0.05, 1.1, -0.95), -0.12, 0.02, 2.3]),
  10: go(10, [at(BASE, 0.05, 1.42, -0.5), 0.08, 0.02, 2.1], [at(BASE, 0.05, 1.45, -0.5), 0.03, 0.02, 1.55]),
  11: go(11, [at(BASE, -0.05, 1.65, -0.5), 0.0, -0.04, 3.7], [at(BASE, 0, 1.65, -0.5), -0.15, 0, 3.3], [21.3, [at(BASE, 0, 1.65, -0.5), 0.05, -0.03, 3.9]], -0.04),
  12: go(12, [at(BASE, 0, 1.2, 0), 0.3, 0.26, 9.4], [at(BASE, 0, 1.2, 0), 0.05, 0.2, 7.4]),
  13: go(13, [at(BASE, 0, 1.2, 0), -0.25, 0.1, 5.2], [at(BASE, 0, 0.98, 0.1), 0.08, 0.05, 3.7], [RADAR, [at(BASE, 0, 1.05, 0), -0.08, 0.07, 4.2]]),
  14: go(14, [at(SKY, 2.6, 1.0, 0), 0.95, 0.1, 30], [at(SKY, 3.2, 1.6, 0), 0.72, 0.04, 25]),
  15: go(15, [at(MOD, 0, 1.25, -1.2), 0.3, 0.12, 4.8], [at(MOD, 0, 0.98, -1.2), 0, 0.08, 3.2]),
  16: go(16, [at(BASE, 0.05, 1.5, -0.5), 0.12, 0.02, 2.5], [at(BASE, 0, 1.75, -0.6), 0, 0.03, 4.9], [HANG, [at(BASE, 0.03, 1.55, -0.5), 0.05, 0.02, 2.9]]),
};

export const KICKS: [number, number][] = [[SANTA, 0.5], [TYPO, 0.9], [REACH, 0.6], [SECRET, 0.7], [PICK, 0.4], [EMERG, 0.7], [ATTACK, 0.8], [HO, 0.8], [HO + 0.33, 0.8], [HO + 0.63, 0.9], [YES, 0.7], [MORE, 0.5], [SLEIGH, 0.6], [SEVENTY, 0.5]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 5 }, { f: CUTS[1], cInf: 1.5 }, { f: CUTS[3], cInf: 0 }, { f: CUTS[4], cInf: 6 }, { f: CUTS[11], cInf: 2 }, { f: CUTS[12], cInf: 4 }, { f: CUTS[13], cInf: 0 }, { f: CUTS[14], cInf: 5 }];
export const dofAt = makeDof(DOF);
