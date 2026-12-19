// Timeline: shots timed to voice/words.json (frame = time x 30), cinematic cameras (orbits, crane pull-backs, push-ins), depth of field.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 1170; // 39 s (voice ends 37.5 s)
//            1 crowd walks   2 country box   3 squash   4 the real box   5 that's it   6 Earth   7 empty plain   8 armrest
const CUTS = [0, 126, 291, 432, 630, 783, 906, 1040, TOTAL];
export const SHOTS: ShotDef[] = CUTS.slice(0, -1).map((a, i) => sh(i + 1, a, CUTS[i + 1]));
export const XFADE: Record<number, number> = { 3: 8, 6: 14, 7: 12, 8: 10 }; // crossfade length (frames) centred on the shot start
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

// far-apart sets (metres)
export const WALK: V3 = [0, 0, 0];        // 1: people walking toward a glass box
export const GIANT: V3 = [3000, 0, 0];    // 2: the country-sized box
export const SQ: V3 = [6000, 0, 0];       // 3: the squash
export const PLAIN: V3 = [9000, 0, 0];    // 4, 5, 7: the real 1 x 1 x 0.5 km box (drawn 60 x 60 x 30 m), miniature town
export const SPACE: V3 = [12000, 0, 0];   // 6: Earth
export const ARM: V3 = [15000, 0, 0];     // 8: inside the box, the armrest

// story beats (s)
export const NOPE = 8.39;     // red cross over the country box
export const SIGN = 6.2;      // "size of a country?" sign
export const SQUASH0 = 9.9;   // people start to converge
export const SQUASH1 = 13.2;  // packed
export const W_AT = 15.4;     // "kilometre wide"
export const L_AT = 16.9;     // "kilometre long"
export const H_AT = 18.9;     // "kilometre tall"
export const THAT = 21.1;     // "That's it"
export const CUBIC = 24.0;    // "cubic kilometre" tag
export const DOT_TAG = 27.9;  // "that box" tag on Earth
export const DUST = 29.6;     // "speck of dust"
export const ALL8 = 31.3;     // "huge": tag over the tiny box
export const MINE = 35.85;    // first armrest shout
export const MINE2 = 36.55;   // second

// the real box in the PLAIN set: 60 x 60 x 30 m, centred at x/z 0
export const BOX = { w: 60, d: 60, h: 30 };
// Earth: radius and the spot where the box sits (unit vector from the centre)
export const EARTH_R = 60;
export const DOT_DIR: V3 = (() => { const v: V3 = [-0.2, 0.26, 0.945]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();

const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * u * (u * (6 * u - 15) + 10); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Sp = { az: number; el: number; d: number };
/** camera on a sphere around the look point: azimuth (rad from +z toward +x), elevation, distance (log-interpolated = constant-feel zoom) */
const orbit = (l0: V3, l1: V3, a: Sp, b: Sp, f0: number, f1: number, fov0 = 40, fov1 = fov0) => (f: number) => {
  const u = sm((f - f0) / (f1 - f0)), m = (x: number, y: number) => x + (y - x) * u;
  const look: V3 = [m(l0[0], l1[0]), m(l0[1], l1[1]), m(l0[2], l1[2])];
  const az = m(a.az, b.az), el = m(a.el, b.el), d = a.d * Math.pow(b.d / a.d, u);
  return { pos: add(look, [d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el)]), look, fov: m(fov0, fov1) };
};
const still = (pos: V3, look: V3, fov = 40) => () => ({ pos, look, fov });

const c = (v: V3, y = 0): V3 => [v[0], y, v[2]];
export const CAMS: Record<number, Key[]> = {
  // 1: low tracking move along the walkers, drifting round toward the box
  1: [{ f: 0, s: orbit(add(WALK, [-4, 2.2, 0]), add(WALK, [12, 3.4, -1]), { az: 0.02, el: 0.04, d: 19 }, { az: 0.3, el: 0.12, d: 38 }, 0, 126, 36, 38) }],
  // 2: worm's-eye view up the cardboard wall to the sky, then the big pull-back that reveals the whole country-sized box
  2: [{ f: 126, s: (f: number) => {
    const u = sm((f - 130) / 150), m = (x: number, y: number) => x + (y - x) * u;
    const piv = add(GIANT, [0, 30, 0]), L0: V3 = add(GIANT, [0, 50, 55]), L1: V3 = add(GIANT, [0, 40, 0]);
    const d0 = 71.8, el0 = -0.405, d1 = 360, el1 = 0.09, d = d0 * Math.pow(d1 / d0, u), el = m(el0, el1), az = m(0, 0.3);
    return { pos: add(piv, [d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el)]), look: [m(L0[0], L1[0]), m(L0[1], L1[1]), m(L0[2], L1[2])] as V3, fov: m(46, 40) };
  } }],
  // 3: high wide view of the crowd, sweeping down into the squeeze
  3: [{ f: 291, s: orbit(add(SQ, [0, 1.0, 0]), add(SQ, [0, 2.4, 0]), { az: -0.5, el: 0.62, d: 34 }, { az: 0.35, el: 0.16, d: 12 }, 291, 420, 38, 34) }],
  // 4: the real box: front (width), swing to the side (length), rise up the corner (height)
  4: [{ f: 432, s: orbit(add(PLAIN, [0, 12, 0]), add(PLAIN, [0, 16, 0]), { az: 0.0, el: 0.05, d: 250 }, { az: 0.95, el: 0.2, d: 235 }, 436, 640, 38, 36) }],
  // 5: crane up and back: it is small on the plain
  5: [{ f: 630, s: orbit(add(PLAIN, [0, 16, 0]), add(PLAIN, [0, 10, 0]), { az: 0.95, el: 0.2, d: 235 }, { az: 0.55, el: 0.42, d: 760 }, 630, 783, 36, 34) }],
  // 6: Earth: start a hair above the box (a speck on the surface), then pull right out to the whole globe
  6: [{ f: 783, s: (f: number) => {
    const u = sm((f - 787) / 45), kb = u * u * u * u, w2 = sm((f - 832) / 74); // w2: the slow drift after the pull-out, so the picture never freezes
    const dot = add(SPACE, scaleV(DOT_DIR, EARTH_R)), ctr = add(SPACE, [0, -6, 0]);
    const look: V3 = [dot[0] + (ctr[0] - dot[0]) * kb, dot[1] + (ctr[1] - dot[1]) * kb, dot[2] + (ctr[2] - dot[2]) * kb];
    const d = 2.0 * Math.pow(450 / 2.0, u) * (1 + 0.3 * w2), az = 0.1 + 0.02 * u + 0.1 * w2, el = 0.28 + (0.1 - 0.28) * u + 0.03 * w2;
    return { pos: add(look, [d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el)]), look, fov: 40 - 2 * u };
  } }],
  // 7: the empty plain: slow push toward the little box
  7: [{ f: 906, s: orbit(add(PLAIN, [0, 14, 0]), add(PLAIN, [0, 14, 0]), { az: -0.32, el: 0.02, d: 640 }, { az: -0.22, el: 0.05, d: 420 }, 906, 1040, 34, 34) }],
  // 8: inside the box: push in on the two seats
  8: [{ f: 1040, s: orbit(add(ARM, [0, 1.35, 0]), add(ARM, [0, 1.3, 0.5]), { az: 0.0, el: 0.02, d: 7.4 }, { az: 0.0, el: 0.02, d: 4.9 }, 1040, 1170, 40, 40) }],
};
function scaleV(v: V3, k: number): V3 { return [v[0] * k, v[1] * k, v[2] * k]; }

export const KICKS: [number, number][] = [[NOPE, 1.5], [SQUASH1 - 0.6, 0.8], [THAT, 0.9], [CUBIC, 0.6], [DUST, 0.7], [MINE, 0.8], [MINE2, 1.0]];
export const { camAt } = makeCams(CAMS, makeKicks(KICKS));

export const DOF: Dof[] = [{ f: 0, cInf: 1.5 }, { f: 126, cInf: 1.5 }, { f: 190, dur: 60, cInf: 0 }, { f: 291, cInf: 1.5 }, { f: 420, dur: 20, cInf: 2 }, { f: 432, cInf: 0 }, { f: 783, cInf: 0 }, { f: 1040, cInf: 3 }];
export const dofAt = makeDof(DOF);
