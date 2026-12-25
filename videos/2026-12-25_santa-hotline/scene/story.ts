// Timeline: shots timed to voice/words.json (frame = time x 30). Sets: the 1955 living room (1-3, 6), the air-defence
// control room (4, 5, 7-9, 12), the night sky (10), a modern living room (11).
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1650; // 55.0 s (voice ends 53.5 s)
//            1 paper  2 typo  3 kid dials  4 red phone  5 colonel  6 kid asks  7 ho ho ho  8 more calls  9 radar  10 years  11 tablet  12 colonel
const CUTS = [0, 150, 270, 366, 492, 702, 840, 1050, 1113, 1245, 1413, 1536, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const XFADE: Record<number, number> = { 3: 12, 4: 10, 10: 14, 11: 14 };
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// sets (metres)
export const HOME: V3 = [0, 0, 0];         // 1955 living room
export const PAPER: V3 = [0, 0.47, 0.6];   // newspaper on the coffee table (top surface)
export const BASE: V3 = [3000, 0, 0];      // control room
export const SKY: V3 = [6000, 300, 0];     // sleigh above the clouds
export const MOD: V3 = [9000, 0, 0];       // modern living room

// story beats (s), from words.json
export const YEAR = 0.26, AD = 2.35, CALL = 3.58;
export const NUMBER = 5.71, TYPO = 7.48;
export const EVE = 9.49, DIAL = 11.28, REACH = 12.38, SECRET = 12.79, HOTLINE = 14.87;
export const COL = 16.56, SHOUP = 17.81, PICK = 18.58, EMERG = 20.98, ATTACK = 22.89;
export const ASK = 25.5, CLAUS = 27.11;
export const PAUSE = 28.29, HO = 30.5, YES = 32.58;
export const MORE = 35.2, RADAR = 39.4, SLEIGH = 41.16;
export const SINCE = 42.28, SEVENTY = 45.38;
export const MILLIONS = 47.26, TRACK = 49.38, BECAUSE = 51.28, HANG = 52.37;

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
export const NUM: V3 = at(PAPER, 0.16, 0.0, 0.38);

export const CAMS: Record<number, Key[]> = {
  // 1: the newspaper on the coffee table, from above, sinking in
  1: [{ f: 0, s: path([{ t: 0, look: at(PAPER, 0, 0, 0.05), az: 0.15, el: 1.15, d: 3.0 }, { t: 5.0, look: at(PAPER, 0.05, 0, 0.15), az: 0.05, el: 1.3, d: 2.2 }]) }],
  // 2: into the phone number
  2: [{ f: 150, s: path([{ t: 5.0, look: at(NUM, 0, 0, -0.05), az: 0.05, el: 1.3, d: 1.3 }, { t: 9.0, look: at(NUM, 0, 0, -0.03), az: 0.0, el: 1.35, d: 0.9 }]) }],
  // 3: the kid at the phone by the tree
  3: [{ f: 270, s: path([{ t: 9.0, look: at(HOME, 1.2, 1.1, -1.4), az: 0.55, el: 0.1, d: 4.4 }, { t: 12.2, look: at(HOME, 1.65, 1.0, -1.3), az: 0.4, el: 0.08, d: 3.4 }]) }],
  // 4: the red phone ringing, pulling back to the control room
  4: [{ f: 366, s: path([{ t: 12.2, look: at(BASE, 0.5, 1.0, 0.1), az: 0.2, el: 0.35, d: 1.6 }, { t: 14.6, look: at(BASE, 0.3, 1.2, 0), az: 0.1, el: 0.25, d: 3.0 }, { t: 16.4, look: at(BASE, 0, 1.6, -1), az: 0.0, el: 0.15, d: 6.5 }]) }],
  // 5: the colonel picks up
  5: [{ f: 492, s: path([{ t: 16.4, look: at(BASE, 0.1, 1.55, -0.4), az: -0.15, el: 0.08, d: 4.4 }, { t: 20.8, look: at(BASE, 0.1, 1.6, -0.4), az: 0.05, el: 0.06, d: 3.6 }, { t: 23.4, look: at(BASE, 0, 1.8, -1.5), az: 0.0, el: 0.08, d: 6.0 }]) }],
  // 6: close on the kid
  6: [{ f: 702, s: path([{ t: 23.4, look: at(HOME, 1.3, 1.05, -1.4), az: -0.25, el: 0.04, d: 2.6 }, { t: 28.0, look: at(HOME, 1.3, 1.05, -1.4), az: -0.15, el: 0.03, d: 2.1 }]) }],
  // 7: close on the colonel: the pause, the laugh, the hat
  7: [{ f: 840, s: path([{ t: 28.0, look: at(BASE, 0, 1.6, -0.5), az: 0.1, el: 0.04, d: 2.3 }, { t: 30.3, look: at(BASE, 0, 1.6, -0.5), az: 0.05, el: 0.04, d: 2.0 }, { t: 31.0, look: at(BASE, 0, 1.7, -0.5), az: 0.0, el: 0.04, d: 3.0 }, { t: 35.0, look: at(BASE, 0, 1.7, -0.5), az: -0.05, el: 0.04, d: 2.7 }]) }],
  // 8: wide: phones ringing everywhere
  8: [{ f: 1050, s: path([{ t: 35.0, look: at(BASE, 0, 1.2, -0.3), az: 0.2, el: 0.32, d: 8.5 }, { t: 37.1, look: at(BASE, 0, 1.2, -0.3), az: 0.12, el: 0.3, d: 7.8 }]) }],
  // 9: the radar scope
  9: [{ f: 1113, s: path([{ t: 37.1, look: at(BASE, -4.4, 1.55, -2.55), az: 0.25, el: 0.1, d: 2.2 }, { t: 41.5, look: at(BASE, -4.4, 1.55, -2.55), az: 0.1, el: 0.1, d: 1.5 }]) }],
  // 10: the sleigh above the clouds while the years tick by
  10: [{ f: 1245, s: path([{ t: 41.5, look: at(SKY, 2.5, 1.5, 0), az: 0.8, el: 0.1, d: 19 }, { t: 47.1, look: at(SKY, 3.2, 1.5, 0), az: 0.55, el: 0.08, d: 21 }]) }],
  // 11: today: a kid on the sofa with the tracker
  11: [{ f: 1413, s: path([{ t: 47.1, look: at(MOD, 0, 1.05, -1.3), az: 0.2, el: 0.12, d: 3.6 }, { t: 51.2, look: at(MOD, 0, 1.0, -1.2), az: 0.05, el: 0.1, d: 2.9 }]) }],
  // 12: the colonel, Santa hat on, still on the line
  12: [{ f: 1536, s: path([{ t: 51.2, look: at(BASE, 0, 1.6, -0.5), az: -0.1, el: 0.05, d: 3.2 }, { t: 55.0, look: at(BASE, 0, 1.6, -0.5), az: 0.05, el: 0.05, d: 2.6 }]) }],
};

export const KICKS: [number, number][] = [[CALL, 0.5], [TYPO, 0.8], [SECRET, 0.7], [EMERG + 0.3, 0.6], [HO, 0.8], [YES + 0.3, 0.6], [SLEIGH - 0.6, 0.6], [SEVENTY, 0.6]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 1.5 }, { f: 1245, cInf: 0 }, { f: 1413, cInf: 1.5 }];
export const dofAt = makeDof(DOF);
