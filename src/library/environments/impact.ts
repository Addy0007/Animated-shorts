// Things that happen: blast, smoke, fire, flying bits, shock ring, sound rings, dust at the feet. All are inked cut-out cards pushed into
// a shot's Stage, so they work in every world; nothing fades (toon smoke shrinks away). Everything is a function of the time.
import type { Stage } from "../../engine/cards";
import { V3, clamp01, easeOut } from "../../engine/math";
import type { Pen } from "../characters/people";

const INK = "#1d1420", PI2 = Math.PI * 2;
const h = (i: number, s = 0) => { const v = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return v - Math.floor(v); };
const shade = (c: string, k: number) => { const n = parseInt(c.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * k + (i === 2 ? 14 * (1 - k) : 0))).join(",")})`; };

/** one ball of toon smoke, 256 x 256, 5 shapes */
const fxBall = (p: Pen, v: number, c: string) => {
  const g = p.g, B: [number, number, number][] = [[128, 128, 62]]; for (let i = 0; i < 7; i++) { const a = (i / 7) * PI2 + v, r = 34 + 16 * h(i, v); B.push([128 + Math.cos(a) * 58, 128 + Math.sin(a) * 54, r]); }
  const all = (grow: number, fill: string) => { g.fillStyle = fill; for (const [x, y, r] of B) { g.beginPath(); g.arc(x, y, r + grow, 0, PI2); g.fill(); } };
  all(9, INK); all(0, shade(c, 0.72)); g.save(); g.beginPath(); for (const [x, y, r] of B) { g.moveTo(x + r, y); g.arc(x, y, r, 0, PI2); } g.clip();
  g.fillStyle = c; for (const [x, y, r] of B) { g.beginPath(); g.arc(x - 9, y - 13, r * 0.93, 0, PI2); g.fill(); } g.fillStyle = "rgba(255,255,255,.32)"; g.beginPath(); g.ellipse(96, 84, 30, 18, -0.6, 0, PI2); g.fill(); g.restore();
};
/** jagged flash, 1024 x 1024 */
const fxFlash = (p: Pen, v: number, c = "#ffd23a") => {
  const g = p.g; g.save(); g.scale(2, 2); const star = (k: number, f: string) => { g.beginPath(); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI2 + v, r = k * (i % 2 ? 108 : 176 + 64 * h(i, v)); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.closePath(); g.fillStyle = f; g.fill(); };
  star(1.06, INK); star(1, c); star(0.64, "#fff6c8"); star(0.34, "#ffffff"); g.restore();
};
const ball = (out: Stage, x: number, y: number, z: number, s: number, i: number, c: string) => { if (s < 0.02) return; const v = i % 5; out.fx.push({ key: `ball|${v}|${c}`, cw: 256, ch: 256, draw: (p) => fxBall(p, v, c), x, y, z, w: s * 1.5, h: s * 1.5, rot: h(i, 3) * 6.28 }); };

/** a blast at `at`: flash, fireball, smoke, flying bits and a ring over the ground. size = radius of the fireball in metres. Pair it with
 *  withShake([[t0, 1]]), a reaction 2-4 frames later and a boom in the mix. */
export const boom = (out: Stage, t: number, o: { at: V3; t0: number; size?: number; smoke?: string; bits?: string[]; ground?: number; seed?: number }) => {
  const u = t - o.t0, S = o.size ?? 1, [X, Y, Z] = o.at, sd = o.seed ?? 1, gy = o.ground ?? 0; if (u < 0 || u > 3.2) return;
  if (u < 0.13) { const v = u < 0.06 ? 0 : 0.7, s = S * (u < 0.06 ? 3.4 : 5); out.fx.push({ key: `flash|${v}`, cw: 1024, ch: 1024, draw: (p) => fxFlash(p, v), x: X, y: Math.max(Y, gy + s * 0.47), z: Z + 0.4 * S, w: s, h: s }); }
  shockRing(out, t, { at: [X, gy, Z], t0: o.t0 + 0.03, r: 5 * S });
  for (let i = 0; i < 9; i++) { const a = h(i, sd) * PI2, e = easeOut(u / 0.4), r = S * (0.25 + 0.75 * h(i, 5)) * e, s = S * (0.75 + 0.5 * h(i, 6)) * Math.min(1, u / 0.07) * (1 - clamp01((u - 0.22) / 0.42) ** 2); if (u < 0.66) ball(out, X + Math.cos(a) * r, Math.max(gy + s * 0.72, Y + 0.3 * S * e + Math.sin(a) * r * 0.8), Z + 0.25 * S * h(i, 8), s, i, ["#ff8a1e", "#ffc22e", "#ff5a1c"][i % 3]); }
  for (let i = 0; i < 16; i++) { const a = h(i, sd + 2) * PI2, d = 0.06 + 0.12 * h(i, 9), v = u - d, life = 1.5 + 1.3 * h(i, 11); if (v < 0 || v > life) continue; const e = easeOut(v / 1.1), r = S * (0.5 + 1.05 * h(i, 12)) * e, s = S * (0.8 + 0.6 * h(i, 13)) * (0.35 + 0.65 * e) * (1 - clamp01((v / life - 0.45) / 0.55) ** 1.6); ball(out, X + Math.cos(a) * r * 1.15, Math.max(gy + s * 0.72, Y + Math.sin(a) * r * 0.6 + S * 0.55 * v), Z - 0.15 * S - 0.5 * S * h(i, 14), s, i + 3, o.smoke ?? ["#8d8796", "#a9a2ae", "#746e80"][i % 3]); }
  debris(out, t, { at: o.at, t0: o.t0, n: 16, power: 5 * Math.sqrt(S), size: 0.17 * S, cols: o.bits, ground: gy, seed: sd });
};

/** bits thrown out of a point; they tumble, fall and stay lying on the ground */
export const debris = (out: Stage, t: number, o: { at: V3; t0: number; n?: number; power?: number; size?: number; cols?: string[]; ground?: number; seed?: number }) => {
  const u = t - o.t0, P = o.power ?? 5, C = o.cols ?? ["#6a5a5a", "#a8826a", "#d8b48a", "#4c4452"], gy = o.ground ?? 0, sd = o.seed ?? 1; if (u < 0) return;
  for (let i = 0; i < (o.n ?? 16); i++) {
    const a = h(i, sd + 20) * PI2, vy = P * (0.7 + 0.7 * h(i, 21)), vh = P * (0.25 + 0.55 * h(i, 22)), s = (o.size ?? 0.17) * (0.6 + 0.9 * h(i, 23)), v0 = o.at[1] - gy, land = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, v0))) / 9.8, v = Math.min(u, land), k = i % 4, c = C[i % C.length];
    out.fx.push({ key: `bit|${k}|${c}`, cw: 96, ch: 96, draw: (p) => { const g = p.g; g.beginPath(); for (let j = 0; j < 5 + (k % 2); j++) { const b = (j / (5 + (k % 2))) * PI2 + k, r = 26 + 15 * h(j, k); g.lineTo(48 + Math.cos(b) * r, 48 + Math.sin(b) * r); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = "round"; g.stroke(); },
      x: o.at[0] + Math.cos(a) * vh * v, y: Math.max(gy + s * 0.3, o.at[1] + vy * v - 4.9 * v * v), z: o.at[2] + Math.sin(a) * vh * 0.7 * v, w: s, h: s, rot: h(i, 25) * 6 + v * (6 + 10 * h(i, 24)) * (i % 2 ? 1 : -1) });
  }
};

/** pale ring that races over the ground, half a second */
export const shockRing = (out: Stage, t: number, o: { at: V3; t0: number; r?: number; dur?: number; col?: string }) => {
  const u = (t - o.t0) / (o.dur ?? 0.5); if (u < 0 || u >= 1) return; const n = Math.round((1 - u) * 8), c = o.col ?? "#fff6dc", w = 2 * (o.r ?? 5) * easeOut(u);
  out.fx.push({ key: `shock|${n}|${c}`, cw: 512, ch: 512, draw: (p) => { const g = p.g, l = 4 + 5 * n; g.beginPath(); g.arc(256, 256, 250 - l / 2 - 5, 0, PI2); g.strokeStyle = INK; g.lineWidth = l + 8; g.stroke(); g.strokeStyle = c; g.lineWidth = l; g.stroke(); }, x: o.at[0], y: o.at[1] + 0.03, z: o.at[2], w, h: w, flat: true });
};

/** smoke that keeps coming out of a point between t0 and t1 (chimney, engine, ruins) */
export const smoke = (out: Stage, t: number, o: { at: V3; t0?: number; t1?: number; size?: number; rise?: number; wind?: number; every?: number; col?: string; seed?: number }) => {
  const S = o.size ?? 0.6, E = o.every ?? 0.16, life = 2.4, a0 = o.t0 ?? -9, a1 = o.t1 ?? 1e4, c = o.col ?? "#b8b2be";
  for (let n = Math.ceil((t - life) / E); n <= t / E; n++) { const b = n * E, v = t - b; if (b < a0 || b > a1 || v < 0) continue; const k = v / life, i = n + (o.seed ?? 0) * 31, s = S * (0.4 + 1.3 * easeOut(k)) * Math.min(1, v / 0.12) * (1 - clamp01((k - 0.55) / 0.45) ** 1.5);
    ball(out, o.at[0] + (o.wind ?? 0.25) * v * v * 0.5 + (h(i, 1) - 0.5) * S * (0.3 + k), o.at[1] + (o.rise ?? 1) * v, o.at[2] - 0.004 * (((n % 50) + 50) % 50), s, ((n % 5) + 5) % 5, c); }
};

/** fire on the ground or on a thing: three tongues inside each other, redrawn on twos like hand-drawn fire */
export const fire = (out: Stage, t: number, o: { at: V3; w?: number; h?: number; seed?: number }) => {
  const f = (Math.floor(t * 15) + (o.seed ?? 0) * 3) % 6, F = ((f % 6) + 6) % 6, H = o.h ?? 0.8, w = o.w ?? H * 0.75;
  out.fx.push({ key: `fire|${F}`, cw: 300, ch: 400, draw: (p) => { const g = p.g, tongue = (k: number, c: string, ink = 0) => { g.beginPath(); g.moveTo(150 - 118 * k, 380); const N = 5; for (let i = 0; i < N; i++) { const x0 = 150 + (-118 + (236 * i) / N) * k, x1 = 150 + (-118 + (236 * (i + 1)) / N) * k, m = 1 - Math.abs(i - 2) * 0.24, top = 380 - 350 * k * m * (0.78 + 0.22 * Math.sin(F * 2.1 + i * 2.6)), sw = 16 * Math.sin(F * 1.7 + i * 1.9); g.quadraticCurveTo(x0 - 6, (380 + top) / 2, (x0 + x1) / 2 + sw, top); g.quadraticCurveTo(x1 + 8, (380 + top) / 2 + 20, x1, 380 - (i < N - 1 ? 90 * k * m : 0)); } g.closePath(); g.fillStyle = c; g.fill(); if (ink) { g.strokeStyle = INK; g.lineWidth = ink; g.lineJoin = "round"; g.stroke(); } };
    tongue(1, "#ff5a1c", 12); tongue(0.72, "#ffa222"); tongue(0.42, "#ffe672"); }, x: o.at[0], y: o.at[1] + H / 2, z: o.at[2], w, h: H });
};

/** rings of sound that run out from a loud thing, turned to the lens */
export const soundRings = (out: Stage, t: number, o: { at: V3; t0: number; t1: number; r?: number; every?: number; col?: string }) => {
  const E = o.every ?? 0.22, life = 0.75, c = o.col ?? "#ffffff";
  for (let b = o.t0; b <= o.t1; b += E) { const k = (t - b) / life; if (k <= 0 || k >= 1) continue; const n = Math.round((1 - k) * 6) + 1, w = 2 * (o.r ?? 1.4) * (0.2 + 0.8 * easeOut(k));
    out.fx.push({ key: `sr|${n}|${c}`, cw: 512, ch: 512, draw: (p) => { const g = p.g, l = 3 * n; g.lineCap = "round"; for (const a of [-0.7, Math.PI - 0.7]) for (const [col, x] of [[INK, 9], [c, 0]] as const) { g.beginPath(); g.arc(256, 256, 236, a, a + 1.4); g.strokeStyle = col; g.lineWidth = l + x; g.stroke(); } }, x: o.at[0], y: o.at[1], z: o.at[2], w, h: w }); }
};

/** little puffs to both sides of the feet: a landing, a hard stop, a jump */
export const dustKick = (out: Stage, t: number, o: { at: V3; t0: number; size?: number; col?: string }) => {
  const u = (t - o.t0) / 0.55, S = o.size ?? 0.22; if (u < 0 || u >= 1) return;
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, r = easeOut(u) * (0.35 + 0.3 * h(i, 31)); ball(out, o.at[0] + s * (0.15 + r), o.at[1] + S * 0.95 + 0.16 * u * h(i, 32), o.at[2] + 0.05 * i - 0.1, S * (0.7 + 0.6 * h(i, 33)) * (1 - u ** 1.6), i, o.col ?? "#e6d8c2"); }
};
