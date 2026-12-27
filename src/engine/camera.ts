// Camera grammar shared by every short: keyed shots with hard cuts or smootherstep glides, slow push-ins with
// "punches" on key words, dolly vs zoom moves, rolls, 7-frame impact kicks, and thin-lens depth of field keys.
import { FPS } from "./format";
import { V3, clamp01, glide } from "./math";

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
/** a camera key: from frame f use s(f); glide into it over dur frames (default 24) or cut */
export type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
export const runKeys = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
export const T = (f: number) => f / FPS;

/** push-in factor since f0 (subject grows ~rate per frame); `punch` raises it for n frames with 8 f soft edges */
export const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** move the camera toward the look point by factor k (k < 1 = closer) */
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** keep the camera still and narrow the lens by factor k */
export const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
export const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

/** impact kicks: [time s, gain]; the image offset flips sign every frame and decays over 7 f */
export const makeKicks = (kicks: [number, number][]) => (t: number) => {
  let a = 0;
  for (const [t0, g] of kicks) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

/** where the camera stands around a point: look, azimuth, elevation (radians), distance, lens, roll */
export type Orbit = { look: V3; az?: number; el?: number; d: number; fov?: number; roll?: number };
export const orbit = (o: Orbit): Shot => {
  const az = o.az ?? 0, el = o.el ?? 0.03;
  return { look: o.look, pos: [o.look[0] + o.d * Math.sin(az) * Math.cos(el), o.look[1] + o.d * Math.sin(el), o.look[2] + o.d * Math.cos(az) * Math.cos(el)], fov: o.fov ?? 38, roll: o.roll ?? 0 };
};
/** the calm shot: lands settled (only a breath of drift for `hold` s so the eye finds the face), makes ONE eased move of `dur` s from a to
 *  b, then drifts on. t0..t1 = seconds of the shot; `at` = when the move starts (put it on the word), default t0 + hold. drift = share
 *  of the way that the slow drift covers. */
export const settled = (a: Orbit, b: Orbit, t0: number, t1: number, o: { hold?: number; dur?: number; at?: number; drift?: number } = {}): Key => ({ f: 0, s: (f) => {
  const t = f / FPS, dr = o.drift ?? 0.18, u = dr * clamp01((t - t0) / (t1 - t0)) + (1 - dr) * glide((t - (o.at ?? t0 + (o.hold ?? 0.45))) / (o.dur ?? 0.8));
  const m = (x: number, y: number) => x + (y - x) * u, w = (k: "az" | "el" | "fov" | "roll", z: number) => m(a[k] ?? z, b[k] ?? z);
  return orbit({ look: a.look.map((v, i) => m(v, b.look[i])) as V3, az: w("az", 0), el: w("el", 0.03), d: a.d * (b.d / a.d) ** u, fov: w("fov", 38), roll: w("roll", 0) });
} });
/** the ground shakes: [time s, strength 0.3 small .. 1 blast, seconds]. Wrap camAt with it. Smooth and dying away, for blasts, landings
 *  and thunder; makeKicks stays the tool for a hard 7-frame hit. */
export const withShake = (camAt: (id: number, f: number) => Cam, hits: [number, number, number?][]) => (id: number, f: number): Cam => {
  const c = camAt(id, f), t = f / FPS; let x = 0, y = 0;
  for (const [t0, g, s = 0.7] of hits) { const u = t - t0; if (u < 0 || u > s) continue; const k = g * (1 - u / s) ** 2; x += k * (Math.sin(u * 61) + 0.5 * Math.sin(u * 97 + 1)); y += k * (Math.sin(u * 73 + 2) + 0.5 * Math.sin(u * 109)); }
  if (!x && !y) return c;
  const d = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]), m = 0.028 * d * Math.tan((c.fov * Math.PI) / 360), rx = (c.look[2] - c.pos[2]) / d, rz = -(c.look[0] - c.pos[0]) / d;
  return { ...c, look: [c.look[0] + rx * x * m, c.look[1] + y * m, c.look[2] + rz * x * m], roll: c.roll + 0.006 * x };
};

/** camAt(shotId, f) and keyEnd(shotId, f) from per-shot key lists + an impact-kick function */
export const makeCams = (cams: Record<number, Key[]>, kickAt: (t: number) => number = () => 0) => {
  const camAt = (id: number, f: number): Cam => {
    const c = runKeys(cams[id], f), a = kickAt(T(f));
    if (!a) return c;
    const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
    const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
    return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
  };
  const keyEnd = (id: number, f: number) => {
    let e = 0;
    for (const k of cams[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
    return Math.max(f, e);
  };
  return { camAt, keyEnd };
};

/** depth of field keys: cInf = blur circle at infinity (px at 1080p, 0 = all sharp), optional focus point */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const makeDof = (keys: Dof[]) => (f: number) => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  const d = keys[i], p = keys[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export { clamp01 };
