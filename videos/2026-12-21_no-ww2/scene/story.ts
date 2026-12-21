// Timeline: shots timed to voice/words.json (frame = time x 30). Most shots fly over one toy 3D world map (MAP);
// the tech field, the living room and the classroom are separate sets far away.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { merc } from "../../../src/library/environments/worldmap/map";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1716; // 57.2 s (voice ends 55.5 s)
//            1 hook  2 survivors  3 watch map  4 Germany  5 Korea  6 Poland  7 empire  8 UN + Cold War  9 tech  10 Moon  11 grandparents  12 atlas
const CUTS = [0, 108, 312, 390, 555, 654, 774, 948, 1119, 1257, 1386, 1530, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const XFADE: Record<number, number> = { 2: 10, 4: 12, 5: 14, 6: 14, 7: 12, 8: 14, 9: 12, 11: 12, 12: 12 };
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// sets (metres)
export const MAP: V3 = [0, 0, 0];          // the world map, 2 m per degree of longitude
export const MS = 2, MD = 0.5;             // map scale, tile thickness
export const FIELD: V3 = [3000, 0, 0];     // 9, 10: jets, computer, rocket, Moon
export const HOME: V3 = [6000, 0, 0];      // 11: living room
export const CLASS: V3 = [9000, 0, 0];     // 12: classroom
/** world position of lon/lat on the map top (+ y) */
export const mp = (lon: number, lat: number, y = 0): V3 => [MAP[0] + lon * MS, MAP[1] + MD + y, MAP[2] - merc(lat) * MS];

// story beats (s), from words.json
export const WW2 = 0.4, NEVER = 1.1;
export const SURVIVE = 3.95, MILLION = 4.03, FRANCE = 8.21;
export const WATCH = 10.71;
export const GER = 13.35, ONE = 14.18, WALL = 16.45;
export const KOREA = 18.8, SPLIT = 19.31, TWO = 20.25;
export const POLAND = 22.11, OLD = 22.61, EAST = 24.27;
export const EMPIRE = 26.1, RED = 27.8, INDIA = 28.7, AFRICA = 29.4, LONGER = 30.14;
export const UN = 32.11, UN_X = 32.43, COLD = 34.8, COLD_X = 35.1;
export const RUSHED = 38.23, JETS = 38.77, COMPUTERS = 39.61, ROCKETS = 40.27;
export const MOON = 42.61, SLIP = 43.83, DECADES = 44.43;
export const GRAND = 46.62, GADGETS = 48.91;
export const ATLAS = 51.62, DIFFERENT = 53.69;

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
const S = (f: number) => f / FPS;
const at = (v: V3, x: number, y: number, z: number): V3 => [v[0] + x, v[1] + y, v[2] + z];

export const CAMS: Record<number, Key[]> = {
  // 1: high over Europe, sinking toward it
  1: [{ f: 0, s: path([{ t: 0, look: mp(14, 47), az: 0.25, el: 1.12, d: 300 }, { t: S(112), look: mp(10, 48), az: 0.12, el: 0.95, d: 175 }]) }],
  // 2: low over the crowd on Western Europe, drifting to France for the flag
  2: [{ f: 108, s: path([{ t: 3.4, look: mp(10, 49, 2), az: -0.25, el: 0.42, d: 72 }, { t: 7.2, look: mp(7, 48, 2), az: -0.05, el: 0.48, d: 60 },
    { t: 8.6, look: mp(2.5, 46.5, 3), az: 0.1, el: 0.5, d: 46 }, { t: 10.6, look: mp(2.5, 46.5, 3), az: 0.18, el: 0.52, d: 42 }]) }],
  // 3: crane up and back over Europe while the tiles ripple
  3: [{ f: 312, s: path([{ t: 10.4, look: mp(8, 48), az: 0.15, el: 0.55, d: 70 }, { t: 13.1, look: mp(15, 50), az: 0.02, el: 1.0, d: 170 }]) }],
  // 4: Germany
  4: [{ f: 390, s: path([{ t: 12.8, look: mp(10.4, 50.4, 1), az: -0.2, el: 0.85, d: 62 }, { t: 15.2, look: mp(10.8, 50.8, 1), az: 0.0, el: 0.88, d: 54 },
    { t: 16.2, look: mp(12.2, 51.6, 0.5), az: 0.1, el: 0.8, d: 42 }, { t: 18.6, look: mp(12.6, 52, 0.5), az: 0.22, el: 0.78, d: 36 }]) }],
  // 5: Korea
  5: [{ f: 555, s: path([{ t: 18.3, look: mp(127.4, 37.6, 1), az: -0.3, el: 0.82, d: 44 }, { t: 21.9, look: mp(127.4, 37.8, 1), az: 0.15, el: 0.9, d: 34 }]) }],
  // 6: Poland slides east
  6: [{ f: 654, s: path([{ t: 21.6, look: mp(18.5, 51, 1), az: -0.15, el: 0.92, d: 80 }, { t: 24.4, look: mp(21.5, 51.5, 1), az: 0.05, el: 0.95, d: 86 }, { t: 25.9, look: mp(21, 51.5, 1), az: 0.12, el: 0.95, d: 92 }]) }],
  // 7: the empire: Britain, then India, then Africa
  7: [{ f: 774, s: path([{ t: 25.6, look: mp(-3, 54, 1), az: -0.2, el: 0.75, d: 40 }, { t: 27.25, look: mp(-2, 53, 1), az: -0.05, el: 0.8, d: 52 },
    { t: 27.8, look: mp(79, 20, 1), az: 0.0, el: 0.95, d: 140 }, { t: 29.0, look: mp(79, 21, 1), az: 0.08, el: 0.98, d: 120 },
    { t: 29.9, look: mp(24, -2, 1), az: 0.0, el: 1.08, d: 300 }, { t: 31.8, look: mp(24, -2, 1), az: 0.06, el: 1.1, d: 280 }]) }],
  // 8: New York's UN flag, then the iron curtain across Europe
  8: [{ f: 948, s: path([{ t: 31.4, look: mp(-74, 40.7, 2), az: -0.35, el: 0.55, d: 34 }, { t: 33.5, look: mp(-74, 40.7, 2), az: -0.1, el: 0.5, d: 28 },
    { t: 34.2, look: mp(20, 50, 2), az: -0.1, el: 0.85, d: 120 }, { t: 37.4, look: mp(20, 50, 2), az: 0.1, el: 0.85, d: 104 }]) }],
  // 9: the tech field: side view along the runway
  9: [{ f: 1119, s: path([{ t: 37.2, look: at(FIELD, -1.5, 5, -4), az: -0.2, el: 0.03, d: 40 }, { t: 41.9, look: at(FIELD, -1, 5.5, -4), az: 0.1, el: 0.05, d: 36 }]) }],
  // 10: rocket and the Moon, looking up
  10: [{ f: 1257, s: path([{ t: 41.8, look: at(FIELD, 2, 10, -6), az: 0.3, el: 0.05, d: 40, fov: 44 }, { t: 43.6, look: at(FIELD, 2, 30, -8), az: 0.25, el: -0.15, d: 50, fov: 46 },
    { t: 46.3, look: at(FIELD, 2, 36, -8), az: 0.2, el: -0.2, d: 56, fov: 46 }]) }],
  // 11: living room: push in on the sofa
  11: [{ f: 1386, s: path([{ t: 46.0, look: at(HOME, 0, 1.55, -1.5), az: -0.05, el: 0.08, d: 9.5 }, { t: 51.1, look: at(HOME, 0.1, 1.4, -1.3), az: 0.06, el: 0.06, d: 7.2 }]) }],
  // 12: classroom: the kid and the atlas, then into the wall map (loops to shot 1)
  12: [{ f: 1530, s: path([{ t: 50.8, look: at(CLASS, 0, 1.5, -0.4), az: 0.25, el: 0.12, d: 6.5 }, { t: 53.4, look: at(CLASS, 0, 1.3, 0.0), az: 0.1, el: 0.12, d: 4.0 }, { t: 54.3, look: at(CLASS, 0, 1.35, 0.0), az: 0.06, el: 0.12, d: 3.5 },
    { t: 55.5, look: at(CLASS, 0, 2.6, -3.9), az: 0.0, el: 0.02, d: 5.5 }, { t: 57.3, look: at(CLASS, 0, 2.6, -3.9), az: 0.0, el: 0.0, d: 2.6 }]) }],
};

export const KICKS: [number, number][] = [[NEVER + 0.3, 1.0], [ONE, 0.7], [WALL, 1.0], [SPLIT + 0.4, 0.7], [EAST, 0.9], [UN_X, 0.8], [COLD_X, 0.8], [JETS, 0.6], [SLIP, 0.8], [DIFFERENT, 1.0]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 0 }, { f: 1386, cInf: 2.5 }, { f: 1530, cInf: 2.5 }];
export const dofAt = makeDof(DOF);
