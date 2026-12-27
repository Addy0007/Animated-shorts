// Acting. A performance is a list of beats ("at 1.2 s the right hand grabs, the face turns to shock"); perform() turns it into
// a pose per frame with the animator's rules built in: a small wind-up before every move, arcs, a tiny overshoot, then a
// still hold, and parts that follow late (body, then head, then hat). Everything is a pure function of time, so frames can render
// in any order and motion blur can sample between frames.
import type { Act, Expr, FrontOpts, Hold } from "../library/characters/people";
import { lidAt } from "./cards";

type P2 = [number, number];
/** hand poses for the screen-right hand (mirrored for the left): x in head widths, y in head heights from the shoulder */
export const HANDS = {
  hang: [0.47, 0.92], hips: [0.4, 0.72], ear: [0.53, -0.49], chest: [0.12, 0.34], belly: [0.1, 0.62], chin: [0.14, 0.0],
  cheek: [0.42, -0.3], face: [0.1, -0.42], up: [0.72, -0.72], cheer: [0.62, -0.95], out: [0.98, 0.1], shrug: [0.8, 0.2],
  point: [0.95, -0.12], pointUp: [0.6, -0.78], desk: [0.62, 0.72], salute: [0.36, -0.72], stop: [0.55, 0.02],
  think: [0.06, -0.02], pockets: [0.3, 0.95], hug: [-0.18, 0.38], head: [0.5, -0.82], slump: [0.2, 0.98],
} satisfies Record<string, P2>;
export type HandPose = keyof typeof HANDS | P2;
export type Beat = {
  t: number;
  expr?: Expr;
  L?: HandPose; R?: HandPose;
  /** whole body lean / head tilt in degrees, look -1..1, sideways shift in metres */
  lean?: number; head?: number; look?: number; x?: number;
  /** jump height in metres / a hit (squash, 0.1 small .. 0.3 big) */
  hop?: number; hit?: number;
  /** 0 = standing, 0.4 = slumped, 1 = ducking */ crouch?: number;
  hold?: Hold | null; cord?: P2 | null; pointR?: boolean; pointL?: boolean;
  /** 1 = normal, 2 = twice as fast (snap), 0.5 = slow and heavy */
  speed?: number;
};
export type PerformOpts = { i?: number; /** idle life 0..2 */ life?: number; /** 0 = snaps into the pose and holds it (default), 1 = rubbery (videos up to 2026-12-26). At most 0.5, for one big reaction */ bounce?: number; talk?: (t: number) => { open: number; round: number } | null };

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** 0 -> 1 spring from rest: f = speed in Hz, z = damping (0.3 bouncy, 0.6 firm, 1 no overshoot) */
export const spring = (x: number, f = 3, z = 0.55) => {
  if (x <= 0) return 0;
  const w = 2 * Math.PI * f; if (z >= 1) return 1 - Math.exp(-w * x) * (1 + w * x);
  const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + ((z * w) / d) * Math.sin(d * x));
};
/** spring with a wind-up: dips below 0 for `a` seconds before the move */
export const windup = (x: number, f = 3, z = 0.55, a = 0.12, k = 0.09) =>
  spring(x, f, z) - (Math.abs(x) < a ? k * Math.sin((Math.PI * (x + a)) / (2 * a)) ** 2 : 0);
/** value that moves to each new target; moves add up, so an interrupted move stays smooth */
export const track = (t: number, keys: [number, number, number?][], f = 3, z = 0.55, k = 0.09) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const s = keys[i][2] ?? 1; v += (keys[i][1] - keys[i - 1][1]) * windup(t - keys[i][0], f * s, z, 0.12 / Math.sqrt(s), k); }
  return v;
};

/** "calm" = the default (user rule, 2026-12-27: people wobbled too much); "classic" videos keep the bouncy motion they were made with */
let BOUNCE = 0;
export const setActing = (a: "calm" | "classic") => { BOUNCE = a === "classic" ? 1 : 0; };

const hand = (p: HandPose, side: number): P2 => { if (typeof p !== "string") return p; const [x, y] = HANDS[p]; return [side * x, y]; };
/** slow, never-repeating idle noise -1..1 */
const drift = (t: number, s: number) => 0.6 * Math.sin(t * 1.9 + s * 2.1) + 0.4 * Math.sin(t * 3.17 + s * 4.7);

export const perform = (t: number, beats: Beat[], o: PerformOpts = {}): { fo: Partial<FrontOpts>; x: number; y: number; sx: number; sy: number } => {
  const i = o.i ?? 0, B = clamp(o.bounce ?? BOUNCE, 0, 1), mix = (calm: number, loose: number) => calm + (loose - calm) * B, life = (o.life ?? 1) * mix(0.18, 1), wk = mix(0.035, 0.09);
  const num = (n: "lean" | "head" | "look" | "x" | "crouch") => { const k: [number, number, number?][] = [[-1e3, 0]]; for (const b of beats) if (b[n] !== undefined) { if (k.length === 1 && b === beats[0]) k[0][1] = b[n]!; else k.push([b.t, b[n]!, b.speed]); } return k; };
  const arm = (n: "L" | "R") => {
    const side = n === "L" ? -1 : 1, ks: [number, P2, number][] = [[-1e3, hand("hang", side), 1]];
    for (const b of beats) if (b[n]) { if (ks.length === 1 && b === beats[0]) ks[0][1] = hand(b[n]!, side); else ks.push([b.t, hand(b[n]!, side), b.speed ?? 1]); }
    const v: P2 = [track(t, ks.map(([a, p, s]) => [a, p[0], s] as [number, number, number]), 3.1, mix(0.78, 0.55), wk), track(t, ks.map(([a, p, s]) => [a, p[1], s] as [number, number, number]), 3.1, mix(0.78, 0.55), wk)];
    for (let j = 1; j < ks.length; j++) { // hands travel on arcs, bowing outward
      const [a, p, s] = ks[j], d = Math.hypot(p[0] - ks[j - 1][1][0], p[1] - ks[j - 1][1][1]), u = clamp(((t - a) * s) / 0.24, 0, 1); v[0] += side * 0.16 * d * Math.sin(Math.PI * u);
    }
    return [v[0] + 0.012 * life * drift(t, i + side), v[1] + 0.014 * life * drift(t + 0.8, i + side * 3)] as P2;
  };
  const leanAt = (x: number) => track(x, num("lean"), 2.3, mix(0.8, 0.5), wk) + 0.7 * life * drift(x, i);
  const headAt = (x: number) => track(x - 0.05, num("head"), 2.7, mix(0.8, 0.45), wk) + mix(0.12, 0.35) * (leanAt(x - 0.07) - leanAt(x)) + 1.3 * life * drift(x * 0.9, i + 5);
  // face: the change is centred on the beat, the new expression overshoots a touch
  let from: Expr = beats[0]?.expr ?? "neutral", expr = from, te = -1e3;
  for (const b of beats) if (b.expr && b.expr !== expr && t >= b.t - 0.07) { from = expr; expr = b.expr; te = b.t; }
  const ke = te < -999 ? 1 : (() => { const u = (t - te + 0.07) / 0.15; return u < 1 ? u * u * (3 - 2 * u) : 1 + mix(0.05, 0.16) * Math.sin((u - 1) * 2.6) * Math.exp(-(u - 1) * 1.5); })();
  // vertical: hops (crouch, air, squash landing) and hits
  const vert = (x: number) => { const a = classicVert(x), c = B < 1 ? calmVert(x) : a; return { y: a.y, s: c.s + (a.s - c.s) * B }; };
  // calm: one small dip before a hop, one squash on landing (or on a hit), then nothing
  const calmVert = (x: number) => {
    let s = 0; const dip = (q: number, len: number) => (q > 0 && q < len ? Math.sin((Math.PI * q) / len) ** 2 : 0);
    for (const b of beats) {
      if (b.hop) { const T = Math.sqrt((8 * b.hop) / 14); s += 0.03 * dip(x - b.t, T) - 0.05 * dip(x - b.t + 0.13, 0.15) - Math.min(0.08, 0.6 * b.hop) * dip(x - b.t - T + 0.02, 0.24); }
      if (b.hit) s -= 0.5 * b.hit * dip(x - b.t, 0.24);
    }
    return { s: s + 0.004 * Math.sin(x * 2.2 + i) };
  };
  const classicVert = (x: number) => {
    let y = 0, s = 0;
    for (const b of beats) {
      if (b.hop) { const T = Math.sqrt((8 * b.hop) / 14), u = (x - b.t) / T; // cartoon gravity 14 m/s2
        if (u > -0.14 / T && u <= 0) s -= 0.13 * Math.sin((Math.PI * (x - b.t + 0.14)) / 0.14 * 0.5) ** 2;
        else if (u > 0 && u < 1) { y += b.hop * 4 * u * (1 - u); s += 0.09 * Math.cos(Math.PI * u) ** 2 - 0.13 * Math.max(0, 1 - u * 6); }
        else if (u >= 1) { const q = x - b.t - T; s += -0.17 * Math.exp(-9 * q) * Math.cos(2 * Math.PI * 3.6 * q) + 0.26 * Math.exp(-40 * q); } }
      if (b.hit) { const q = x - b.t; if (q > 0) s -= b.hit * Math.exp(-7.5 * q) * Math.sin(2 * Math.PI * 3.4 * q); }
    }
    return { y, s: s + 0.007 * life * Math.sin(x * 3.3 + i) };
  };
  const V = vert(t), late = vert(t - 0.06);
  // the hat / hair trails the head: difference between where the head is and where it was
  const hx = (x: number) => track(x, num("x"), 2.4, mix(0.85, 0.6), wk) * 90 + leanAt(x) * 2.2 + headAt(x) * 1.1, hy = (x: number) => { const v = vert(x); return -(v.y * 90 + v.s * 170); };
  const drag: P2 = [clamp((hx(t - 0.1) - hx(t)) * 1.5, -26, 26), clamp((hy(t - 0.08) - hy(t)) * 1.1, -26, 26)];
  const surprise = expr === "shock" && te > -999 ? Math.max(0, t - te) : -1;
  const hatUp = Math.max(0, 1.1 * (late.y - V.y) * 60 + (surprise >= 0 && surprise < 0.34 ? 20 * Math.sin((Math.PI * surprise) / 0.34) : 0));
  let hold: Hold | null = null, cord: P2 | null = null, pR = 0, pL = 0;
  for (const b of beats) {
    if (t >= b.t) { if (b.hold !== undefined) hold = b.hold; if (b.cord !== undefined) cord = b.cord; }
    if (b.pointR !== undefined) pR += ((b.pointR ? 1 : 0) - pR) * clamp((t - b.t) / 0.1, 0, 1);
    if (b.pointL !== undefined) pL += ((b.pointL ? 1 : 0) - pL) * clamp((t - b.t) / 0.1, 0, 1);
  }
  const R = arm("R"), L = arm("L"), tk = o.talk?.(t);
  const act: Act = { L, R, from, k: ke, drag, hatUp, pointR: pR, pointL: pL, sweat: (t * 0.7 + i * 0.3) % 1, fx: 0.5 * track(t - 0.02, num("look"), 4, 0.7) * 5, fy: tk ? -0.8 * tk.open : 0 };
  if (beats.some((b) => b.crouch !== undefined)) act.crouch = clamp(track(t, num("crouch"), 2.6, mix(0.85, 0.55), wk), 0, 1.1);
  if (tk) { act.talk = tk.open; act.round = tk.round; }
  if (hold) { act.hold = hold; act.holdA = -86 * clamp((R[1] + 0.42) / 0.85, 0, 1); if (cord) { act.cord = cord; act.cordWave = 14 * (hx(t - 0.12) - hx(t)) / 10 + 3 * Math.sin(t * 9) * Math.exp(-3 * Math.max(0, t - (beats.find((b) => b.hold)?.t ?? t))); } }
  const s = clamp(V.s, -0.3, 0.3);
  return { fo: { mode: "stand", expr, act, tilt: leanAt(t), headTilt: headAt(t), look: clamp(track(t, num("look"), 4.5, 0.8, 0), -1, 1), blink: blink(t, i, te) }, x: track(t, num("x"), 2.4, mix(0.85, 0.6), wk), y: V.y, sx: 1 - 0.7 * s, sy: 1 + s };
};
/** smooth lids from the shared blink schedule; no blink on top of an expression change */
const blink = (t: number, i: number, te: number) => {
  if (t < 0.5 || Math.abs(t - te) < 0.25) return 0; // eyes open on the first frames: they are the thumbnail
  const f = t * 30, a = lidAt(Math.floor(f) / 30, i), b = lidAt((Math.floor(f) + 1) / 30, i); return a + (b - a) * (f - Math.floor(f));
};

// ---------------- lip sync from the caption timings ----------------
type Word = { w: string; s: number; e: number };
const MW: Record<string, [number, number]> = { a: [1, 0.1], e: [0.62, 0], i: [0.55, 0], o: [0.85, 0.9], u: [0.5, 1], y: [0.45, 0] };
/** mouth for one speaker: words spoken between t0 and t1 become syllables (vowels open, m / b / p close). null = silent */
export const lipsync = (words: Word[], t0: number, t1: number) => {
  const syl: { a: number; b: number; open: number; round: number }[] = [];
  for (const w of words) {
    if (w.e <= t0 || w.s >= t1) continue;
    const s = w.w.toLowerCase().replace(/[^a-z]/g, "").replace(/([^aeiou])e$/, "$1"), g = s.match(/[aeiouy]+/g) ?? ["e"], e = Math.min(w.e, w.s + 0.13 + g.length * 0.2), d = (e - w.s) / g.length;
    g.forEach((v, n) => { const [open, round] = MW[v[0]] ?? MW.e; syl.push({ a: w.s + n * d, b: w.s + (n + 1) * d, open, round }); });
  }
  return (t: number) => {
    if (!syl.length || t < syl[0].a - 0.05 || t > syl[syl.length - 1].b + 0.08) return null;
    let open = 0, round = 0; // the mouth leads the sound by about a frame
    for (const y of syl) { const u = (t + 0.035 - y.a) / (y.b - y.a); if (u > 0 && u < 1) { const k = Math.sin(Math.PI * u ** 0.75) ** 0.8; open = Math.max(open, y.open * k); round = y.round * k; } }
    return { open, round };
  };
};
