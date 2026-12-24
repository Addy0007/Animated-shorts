// Timeline: shots timed to voice/words.json (frame = time x 30). Sets far apart: the snowy night town (1, 5, 6),
// the snow plain of kids and homes (2, 3), the globe in space (4), the night sky above the clouds (7-10), the living room (11, 12).
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1575; // 52.5 s (voice ends 50.7 s)
//            1 hook  2 kids  3 homes  4 globe  5 dash  6 blink  7 sleigh speed  8 air  9 meteors  10 squash  11 tree  12 behind you
const CUTS = [0, 123, 270, 393, 516, 657, 756, 993, 1083, 1200, 1293, 1410, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const XFADE: Record<number, number> = { 3: 10, 4: 12, 5: 12, 7: 12, 11: 14 };
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// sets (metres)
export const TOWN: V3 = [0, 0, 0];         // street of snowy houses along +x (row at z = -6)
export const PLAIN: V3 = [3000, 0, 0];     // flat snow plain
export const SPACE: V3 = [6000, 0, 0];     // the globe
export const SKY: V3 = [9000, 300, 0];     // the sleigh team, above a cloud sea
export const HOME: V3 = [12000, 0, 0];     // living room
export const GLOBE_R = 10;
export const HOUSE_DX = 8;                 // street spacing

// story beats (s), from words.json
export const SANTA0 = 0.4, ONE_NIGHT = 2.56;
export const SEVEN = 4.71, MILLION_K = 5.29, KIDS = 6.05, XMAS = 7.14;
export const HOMES_280 = 10.52, MILLION_H = 11.57, HOMES = 12.6;
export const ZONES = 13.25, H31 = 14.72, DARK = 16.11;
export const K25 = 17.58, EVERY_SEC = 20.22;
export const BLINK = 22.06, DONE = 23.27, H300 = 23.69;
export const SLEIGH = 26.29, KM = 27.47, PER_SEC = 29.5, X3000 = 30.21, SOUND = 32.56;
export const AIR = 33.58, WAY = 35.39;
export const DEER = 36.67, HEAT = 37.59, METEOR = 39.21;
export const SANTA = 40.37, SQUASH = 41.49, FLAT = 42.73;
export const WHO = 43.33, PRESENTS = 46.07;
export const LOOK = 47.0, BEHIND = 47.61, MUM = 49.19, DAD = 49.82;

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

/** shot 1: where the sleigh is (flies in from the left, slows over the house at x = 0) */
export const sleighX1 = (t: number) => -40 * (1 - sm(t / 2.6)) ** 1.6 + 0.6 * Math.max(0, t - 2.6);
/** shots 5, 6: how far down the street Santa is (accelerates; jumps 300 houses in the blink) */
const run = (t: number) => { const u = Math.max(0, t - 17.0); return 4 * u + 9 * u * u; }; // 0 .. ~260 m by the blink
export const BLINK_SHUT = BLINK + 0.17;
export const dashX = (t: number) => (t < BLINK_SHUT ? run(t) : run(BLINK_SHUT) + 120 + 0.5 * (t - BLINK_SHUT));

export const CAMS: Record<number, Key[]> = {
  // 1: low on the snowy street looking up at the roofs; the sleigh flies in
  1: [{ f: 0, s: path([{ t: 0, look: at(TOWN, -1, 7.5, -6), az: 0.15, el: 0.1, d: 34 }, { t: 4.1, look: at(TOWN, 3.4, 8.5, -6), az: 0.05, el: 0.08, d: 28 }]) }],
  // 2: kids pop up on the snow plain; crane back as the crowd grows
  2: [{ f: 123, s: path([{ t: 4.0, look: at(PLAIN, 0, 1.3, -4), az: 0.0, el: 0.12, d: 9 }, { t: 8.9, look: at(PLAIN, 0, 2.0, -10), az: 0.05, el: 0.25, d: 20 }]) }],
  // 3: the kids become houses; crane high
  3: [{ f: 270, s: path([{ t: 8.9, look: at(PLAIN, 0, 2.0, -10), az: 0.05, el: 0.25, d: 20 }, { t: 10.6, look: at(PLAIN, 0, 2, -30), az: 0.08, el: 0.5, d: 55 }, { t: 13.1, look: at(PLAIN, 0, 0, -70), az: 0.12, el: 0.72, d: 140 }]) }],
  // 4: the globe, night sweeping round
  4: [{ f: 393, s: path([{ t: 13.0, look: SPACE, az: 0.3, el: 0.35, d: 52 }, { t: 17.2, look: SPACE, az: 0.05, el: 0.25, d: 44 }]) }],
  // 5, 6: tracking alongside the street with Santa
  5: [{ f: 516, s: (f: number) => { const t = f / FPS, x = dashX(t); return path([{ t: 0, look: at(TOWN, x + 0.3, 6.6, -6), az: 0.15, el: 0.08, d: 15 }])(f); } }],
  6: [{ f: 657, s: (f: number) => { const t = f / FPS, x = dashX(t), u = sm((t - DONE) / 1.4); return path([{ t: 0, look: at(TOWN, x + 1 - 6 * u, 6.8, -6), az: 0.25 - 0.1 * u, el: 0.12 + 0.12 * u, d: 15 + 22 * u }])(f); } }],
  // 7: the sleigh team above the clouds, 3/4 side; pulls back to show the team
  7: [{ f: 756, s: path([{ t: 25.2, look: at(SKY, 0.5, 1.3, 0), az: 0.9, el: 0.1, d: 14 }, { t: 28.5, look: at(SKY, 3.0, 1.3, 0), az: 0.75, el: 0.1, d: 21 },
    { t: 30.3, look: at(SKY, 3.5, 1.3, 0), az: 0.6, el: 0.08, d: 21 }, { t: 33.0, look: at(SKY, 3.8, 1.3, 0), az: 0.55, el: 0.08, d: 20 }]) }],
  // 8: in front of the lead reindeer: the air piles up
  8: [{ f: 993, s: path([{ t: 33.0, look: at(SKY, 7.0, 1.4, 0), az: 1.0, el: 0.08, d: 13 }, { t: 36.0, look: at(SKY, 7.0, 1.4, 0), az: 0.9, el: 0.06, d: 11 }]) }],
  // 9: the reindeer turn into meteors
  9: [{ f: 1083, s: path([{ t: 36.0, look: at(SKY, 3.5, 1.3, 0), az: 0.75, el: 0.1, d: 20 }, { t: 39.0, look: at(SKY, 3.8, 1.3, 0), az: 0.6, el: 0.08, d: 18 }, { t: 40.0, look: at(SKY, 3.8, 1.3, 0), az: 0.58, el: 0.08, d: 19 }]) }],
  // 10: Santa close-up in the sleigh
  10: [{ f: 1200, s: path([{ t: 40.0, look: at(SKY, -0.2, 1.7, 0), az: 0.2, el: 0.06, d: 7.5 }, { t: 43.1, look: at(SKY, -0.2, 1.5, 0), az: 0.1, el: 0.06, d: 6.2 }]) }],
  // 11: the living room: the kid in front of the tree, staring into the lens
  11: [{ f: 1293, s: path([{ t: 43.1, look: at(HOME, -0.3, 1.4, -1.5), az: 0.1, el: 0.08, d: 7.0 }, { t: 47.0, look: at(HOME, -0.1, 1.15, -1.2), az: 0.0, el: 0.06, d: 5.0 }]) }],
  // 12: the camera turns round: mum and dad behind us
  12: [{ f: 1410, s: path([{ t: 46.9, look: at(HOME, -0.1, 1.15, -1.2), az: 0.0, el: 0.06, d: 5.0 }, { t: 47.4, look: at(HOME, -0.1, 1.4, -1.2), az: 0.25, el: 0.06, d: 5.0 },
    { t: 48.4, look: at(HOME, -0.45, 1.6, 2.6), az: Math.PI, el: 0.04, d: 6.0 }, { t: 52.5, look: at(HOME, -0.45, 1.55, 2.6), az: Math.PI, el: 0.04, d: 5.2 }]) }],
};

export const KICKS: [number, number][] = [[ONE_NIGHT, 0.6], [XMAS, 0.5], [MILLION_H, 0.6], [K25, 0.7], [BLINK + 0.4, 0.8], [X3000, 1.0], [METEOR, 1.0], [FLAT, 1.0], [BEHIND + 0.8, 0.8], [DAD, 0.6]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 0 }, { f: 1293, cInf: 2.0 }];
export const dofAt = makeDof(DOF);
