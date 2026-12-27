// Attention lab: a gorilla SUIT (zip and all, our own design), balls, a lung scan with a hidden gorilla, sunglasses for the T-Rex,
// tape-rewind stripes. First used: invisible-gorilla.
import { Pen, INK, blobPts, mul } from "./people";
import { trex, type TrexOpts } from "./dinos";

type P2 = [number, number];
const FUR = "#4a4560", FUR_D = "#35304a", SKIN = "#a08c98";
export type GorillaOpts = { /** hands in the 600 x 1000 drawing */ L?: P2; R?: P2; /** 0..1 stride */ step?: number; /** -1..1 */ look?: number; tilt?: number; bob?: number; blink?: boolean; mouth?: number; /** draws no face: the back view of an empty mask */ light?: number };
/** person in a gorilla suit, front view, soles at y = 975 */
export const gorilla = (p: Pen, o: GorillaOpts = {}) => {
  const { L = [96, 760], R = [504, 760], step = 0, look = 0, tilt = 0, bob = 0, blink = false, mouth = 0 } = o, light = o.light ?? -2.1, ow = 12, y = -bob;
  const bean = (cx: number, cy: number, a: number, b: number, c: string, seed: number, egg = 0) => { const q = blobPts(cx, cy, { a, b, nTop: 2.1, nBot: 2.3, egg, asym: 0, rot: 0, noise: 0.012, seed }); p.shadedFill(q, c, mul(c, [0.66, 0.66, 0.8]), light, Math.max(a, b)); p.inkRing(q, ow, -light); return q; };
  for (const s of [-1, 1]) { const up = Math.max(0, s * step) * 46; p.line([[300 + s * 70, 760 + y], [300 + s * 82, 925 - up]], FUR_D, 92); bean(300 + s * 98, 945 - up, 68, 32, SKIN, 4); }
  const body = bean(300, 610 + y, 172, 208, FUR, 2, 0.1);
  p.clip(body, () => { p.ell(300, 660 + y, 112, 150, "#625c7a", 0); for (let i = 0; i < 9; i++) p.stroke([[150 + i * 38, 450 + (i % 2) * 24 + y], [140 + i * 38, 478 + (i % 2) * 24 + y]], 7, FUR_D); });
  p.stroke([[300, 470 + y], [300, 800 + y]], 9, "#d8d4e4"); for (let i = 0; i < 11; i++) p.stroke([[291, 482 + i * 29 + y], [309, 482 + i * 29 + y]], 5, INK); // the zip gives it away
  p.poly([[290, 470 + y], [310, 470 + y], [316, 512 + y], [284, 512 + y]], "#f2c84a", 6);
  p.rot = [(tilt * Math.PI) / 180, 300, 440 + y];
  for (const s of [-1, 1]) { p.ell(300 + s * 134, 300 + y, 34, 40, FUR, ow); p.ell(300 + s * 134, 302 + y, 17, 22, SKIN, 0); }
  bean(300, 286 + y, 134, 128, FUR, 6); p.ell(300, 172 + y, 58, 34, FUR, 0); p.arc(300, 184 + y, 62, 46, 200, 340, ow);
  p.ell(300, 268 + y, 96, 66, SKIN, 8); p.ell(300, 348 + y, 86, 62, SKIN, 8); p.ell(300, 312 + y, 74, 40, SKIN, 0);
  p.poly([[196, 232 + y], [404, 232 + y], [390, 256 + y], [210, 256 + y]], FUR_D, 0);
  for (const s of [-1, 1]) { const x = 300 + s * 42; if (blink) p.stroke([[x - 20, 274 + y], [x + 20, 274 + y]], 9); else { p.ell(x, 274 + y, 24, 24, "#ffffff", 7); p.dot(...p.P(x + look * 10, 276 + y) as P2, 10); } p.dot(...p.P(300 + s * 16, 322 + y) as P2, 8); }
  if (mouth > 0.05) p.ell(300, 366 + y, 44, 8 + 26 * mouth, "#7a2436", 8); else p.arc(300, 340 + y, 46, 30, 25, 155, 9);
  p.rot = null;
  for (const [s, h] of [[-1, L], [1, R]] as [number, P2][]) { const a: P2 = [300 + s * 138, 500 + y], e: P2 = [(a[0] + h[0]) / 2 + s * 74, (a[1] + h[1] + y) / 2 + 26]; const c: P2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = 1 - t; c.push([u * u * a[0] + 2 * u * t * e[0] + t * t * h[0], u * u * a[1] + 2 * u * t * e[1] + t * t * (h[1] + y)]); } p.line(c, FUR, 74); p.ell(h[0], h[1] + y, 48, 44, SKIN, ow); for (const k of [-1, 0, 1]) p.arc(h[0] + k * 24, h[1] + y + 10, 10, 14, 200, 340, 5); }
};

/** ball, 200 x 200. kind "red" (star) or "basket" */
export const fxBall = (p: Pen, kind: "red" | "basket", a: number) => {
  const g = p.g, c = kind === "red" ? "#f0322c" : "#f08a2c"; p.ell(100, 100, 84, 84, c, 0); g.save(); g.beginPath(); g.arc(100, 100, 84, 0, 7); g.clip();
  g.fillStyle = kind === "red" ? "#b81c26" : "#c4601c"; g.beginPath(); g.arc(100, 100, 120, 0, 7); g.arc(82, 78, 92, 0, 7, true); g.fill(); g.translate(100, 100); g.rotate(a);
  if (kind === "red") { g.fillStyle = "#fff3d8"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 19 : 44, b = (i * Math.PI) / 5; g.lineTo(Math.sin(b) * r, -Math.cos(b) * r); } g.closePath(); g.fill(); }
  else { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-90, 0); g.lineTo(90, 0); g.moveTo(0, -90); g.lineTo(0, 90); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 92, 0, 62, 0, 7); g.stroke(); } }
  g.restore(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(68, 58, 18, 11, -0.7, 0, 7); g.fill(); p.ell(100, 100, 84, 84, null, 11);
};

/** lung scan, 1000 x 800, glowing blue-grey; gor = how clearly the little gorilla shows 0..1 */
export const fxScan = (p: Pen, gor = 0.6) => {
  const g = p.g; g.fillStyle = "#0b1628"; g.fillRect(0, 0, 1000, 800); g.fillStyle = "#93aecb"; g.beginPath(); g.ellipse(500, 410, 445, 330, 0, 0, 7); g.fill(); g.fillStyle = "#5c7696"; g.beginPath(); g.ellipse(500, 410, 408, 294, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = "#12233c"; g.beginPath(); g.ellipse(500 + s * 200, 400, 160, 232, s * 0.14, 0, 7); g.fill(); g.strokeStyle = "#a8c0da"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#3e5a7c"; g.lineCap = "round";
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.33; g.lineWidth = 9 - (i % 3) * 2; g.beginPath(); g.moveTo(500 + s * 70, 410); g.quadraticCurveTo(500 + s * (130 + 20 * (i % 2)), 410 + Math.sin(a) * 90, 500 + s * (170 + Math.cos(a) * 150), 400 + Math.sin(a) * 190); g.stroke(); } }
  g.fillStyle = "#d8e6f4"; g.beginPath(); g.ellipse(500, 640, 62, 54, 0, 0, 7); g.fill(); g.fillStyle = "#93aecb"; g.beginPath(); g.ellipse(490, 390, 66, 104, 0.2, 0, 7); g.fill();
  g.fillStyle = "#f2f8ff"; for (const [x, y, r] of [[212, 330, 8], [352, 500, 9], [262, 540, 7], [640, 300, 8], [800, 470, 9], [702, 560, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.save(); g.globalAlpha = gor; g.fillStyle = "#dbe8f5"; g.translate(735, 405); g.beginPath(); g.ellipse(0, 10, 36, 44, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -48, 25, 24, 0, 0, 7); g.fill(); g.strokeStyle = "#dbe8f5"; g.lineWidth = 19; g.lineCap = "round"; g.beginPath(); g.moveTo(-26, -14); g.quadraticCurveTo(-72, 10, -52, 52); g.moveTo(26, -14); g.quadraticCurveTo(74, -34, 56, -74); g.moveTo(-16, 42); g.lineTo(-22, 80); g.moveTo(16, 42); g.lineTo(22, 80); g.stroke(); g.fillStyle = "#12233c"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 9, -50, 4.5, 0, 7); g.fill(); } g.restore();
};

/** the dancing T-Rex with sunglasses (1500 x 1000) */
export const coolRex = (p: Pen, o: TrexOpts) => {
  trex(p, o); const r = (((o.head ?? 0) - 8 * (o.roar ?? 0)) * Math.PI) / 180, by = -(o.bob ?? 0), R = (x: number, y: number): P2 => [960 + (x - 960) * Math.cos(r) - (y - 440) * Math.sin(r), 440 + by + (x - 960) * Math.sin(r) + (y - 440) * Math.cos(r)];
  p.stroke([R(985, 306), R(1080, 312)], 16); p.poly([R(1056, 288), R(1168, 292), R(1160, 352), R(1112, 366), R(1066, 346)], "#2a2440", 10); p.stroke([R(1082, 306), R(1106, 306)], 9, "#ffffff"); p.poly([R(1182, 294), R(1236, 298), R(1230, 344), R(1192, 350)], "#2a2440", 10); p.stroke([R(1164, 300), R(1186, 302)], 12);
};

/** torn stripes of a tape running backwards (540 x 960), k = 0..5 */
export const fxTape = (p: Pen, k: number) => { const g = p.g, h = (i: number) => { const v = Math.sin((i + k * 13) * 91.7) * 43758.5; return v - Math.floor(v); }; for (let b = 0; b < 3; b++) { const y0 = 960 * ((b * 0.36 + k * 0.17) % 1); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * h(i + b * 40)})`; g.fillRect(h(i * 3 + b) * 540, y0 + h(i * 7 + b) * 44, 30 + 130 * h(i * 5 + b), 3 + 3 * h(i)); } g.fillStyle = "rgba(180,220,255,.16)"; g.fillRect(0, y0 - 6, 540, 58); } };
