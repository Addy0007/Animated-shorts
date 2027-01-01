// The world where time is money: everybody wears a watch that counts down. Cast, big watch for close-ups, flowing time, small props, and
// the acting helpers that both parts share. First used: life-watch-1 / life-watch-2.
import * as THREE from "three";
import { Beat, PerformOpts, perform, spring } from "../../engine/perform";
import { CamInfo, Stage, blob, person, q } from "../../engine/cards";
import { clamp01 } from "../../engine/math";
import { pin } from "../environments/depth";
import { INK, Outfit, Pen, TOON } from "./people";
import { fxShout } from "./labels";

type V3 = [number, number, number];
export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
/** watch colours: plenty, low, rich, dead */
export const GREEN = "#5dff9e", RED = "#ff4a4a", GOLD = "#ffd23a", OFF = "#2f2b40";

// ---------------- cast ----------------
/** the same person with a watch in this colour */
export const wear = (o: Outfit, watch?: string): Outfit => ({ ...o, watch });
/** time bank guard: sleeves over the wrists, always */
export const GUARD: Outfit = { jacket: "#3a4478", pants: "#252c50", boots: "#1e1c22", hat: "peaked", cap: "#2c3564", buttons: "#f2c84a", wear: "tunic", cuff: true, hair: "#2a2430", build: "stout" };
export const GUARD2: Outfit = { ...GUARD, build: "adult", skin: "#c99067", moustache: "#2a2430" };
/** the man on the bench */
export const SLEEPER: Outfit = { jacket: "#7a4f9c", pants: "#4a3f5c", boots: "#3a2a20", hat: "hair", hair: "#ece8ee", hairdo: "tufts", beard: "#f0ecf0", wear: "coat", scarf: "#f2b53c", watchL: true };
export const THIEF: Outfit = { jacket: "#3c3854", pants: "#26243a", boots: "#1e1c22", hat: "cap", cap: "#26243a", hair: "#26243a", wear: "zip", scarf: "#d0342c" };

// ---------------- helpers ----------------
export const add = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export type ActOpts = PerformOpts & { sit?: boolean; scale?: number; shadow?: boolean; roll?: number; /** steps a second: legs march while the arms act */ walk?: number; /** never blinks */ stare?: boolean };
export const act = (out: Stage, cam: CamX, t: number, i: number, o: Outfit, key: string, p: V3, beats: Beat[], e: ActOpts = {}) => {
  const a = perform(t, beats, { i, ...e }), k = e.scale ?? 1; if (e.sit) a.fo.mode = "sit"; if (e.stare) a.fo.blink = 0; if (e.walk) { a.fo.mode = "march"; a.fo.phase = q((((t * e.walk) / 2) % 1 + 1) % 1, 24); }
  out.places.push({ ...person(cam, { i, o, okey: `${key}${o.watch ?? ""}${o.torn ? `torn${o.torn}` : ""}${o.worn ? `worn${o.worn}` : ""}` }, p[0] + a.x, p[1] + a.y, p[2], { side: false, mirror: false }, a.fo, {}, k), sx: a.sx, sy: a.sy, roll: e.roll });
  if (e.shadow !== false) blob(out, p[0] + a.x, p[1], p[2], k * Math.max(0.4, 1 - a.y), 1);
};
export const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, rot = 0, soft = false) => { if (w > 0.003) out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h: (w * ch) / cw, rot, soft }); };
export const shout = (out: Stage, cam: CamX, t: number, t0: number, text: string, u: number, v: number, size: number, fill = GOLD, rot = 0) => { const s = spring(t - t0, 4, 0.5); if (t > t0 && s > 0.02) pin(out, cam, `sh|${text}|${fill}`, 800, 360, (p) => fxShout(p, text, fill), u, v, size * s, rot); };

// ---------------- the big watch ----------------
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g" };
/** seven-segment digits centred on x, y; h = digit height */
export const led = (g: CanvasRenderingContext2D, text: string, x: number, y: number, h: number, col: string, dim = "rgba(255,255,255,.05)", fat = 1) => {
  const w = h * 0.52, gap = h * 0.17, adv = (c: string) => (c === ":" ? h * 0.2 : w) + gap, W = [...text].reduce((s, c) => s + adv(c), -gap), T = h * 0.13 * fat; let cx = x - W / 2;
  const segs: Record<string, [number, number, number, number]> = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] };
  g.save(); g.lineCap = "round"; g.lineWidth = T;
  for (const c of text) {
    if (c === ":") { g.fillStyle = col; g.shadowColor = col; g.shadowBlur = h * 0.16; for (const k of [0.3, 0.7]) { g.beginPath(); g.arc(cx + h * 0.1, y - h / 2 + k * h, T * 0.62, 0, 7); g.fill(); } }
    else for (const [k, [x0, y0, x1, y1]] of Object.entries(segs)) { const on = (SEG[c] ?? "").includes(k), m = T * 0.75, dx = Math.sign(x1 - x0) * m, dy = Math.sign(y1 - y0) * m;
      g.strokeStyle = on ? col : dim; g.shadowColor = col; g.shadowBlur = on ? h * 0.16 : 0; g.beginPath(); g.moveTo(cx + x0 + dx, y - h / 2 + y0 + dy); g.lineTo(cx + x1 - dx, y - h / 2 + y1 - dy); g.stroke(); }
    cx += adv(c);
  }
  g.restore();
};
export type WatchOpts = { text: string; label?: string; top?: string; col?: string; sleeve?: string; skin?: string; /** no arm: the watch lies on the ground */ loose?: boolean; /** only the arm: nobody home */ bare?: boolean; /** with bare: an intact sleeve that is pulled back, 0 covers the wrist .. 1 shows it */ pull?: number };
/** forearm across the card with the watch on it, 1400 x 1000 */
export const fxWatch = (p: Pen, o: WatchOpts) => {
  const g = p.g, col = o.col ?? GREEN, skin = o.skin ?? "#ffe7c8", rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); }, ink = (w: number) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.stroke(); };
  if (!o.loose) {
    g.fillStyle = skin; g.fillRect(-20, 330, 1440, 340); g.fillStyle = "rgba(200,120,110,.28)"; g.fillRect(-20, 570, 1440, 100); g.strokeStyle = INK; g.lineWidth = 26; for (const y of [330, 670]) { g.beginPath(); g.moveTo(-20, y); g.lineTo(1420, y); g.stroke(); }
    const s = o.sleeve ?? "#f08a2c"; g.fillStyle = s; // sleeve on the left side, frayed when the arm is bare
    g.beginPath(); g.moveTo(-20, 290); if (o.pull !== undefined) { const x = 1050 - 730 * o.pull; g.lineTo(x, 290); g.lineTo(x, 710); } else if (o.bare) { for (const [x, y] of [[330, 290], [420, 345], [330, 400], [450, 455], [350, 520], [470, 580], [340, 630], [410, 710]]) g.lineTo(x, y); } else { g.lineTo(215, 290); g.lineTo(215, 710); } g.lineTo(-20, 710); g.closePath(); g.fill(); ink(26);
    if (!o.bare) { g.fillStyle = "rgba(20,10,40,.16)"; g.fillRect(150, 303, 52, 394); }
  }
  if (o.pull !== undefined) { const x = 1050 - 730 * o.pull; g.fillStyle = "#f2c84a"; g.fillRect(x - 70, 303, 26, 394); if (o.pull < 1) return; }
  if (o.bare) { g.save(); g.strokeStyle = "rgba(200,40,60,.85)"; g.lineWidth = 13; g.setLineDash([44, 30]); g.lineCap = "round"; g.beginPath(); g.roundRect(545, 325, 390, 350, 80); g.stroke(); g.restore(); return; } // dashed: where a watch should be
  const strap = (y: number, h: number) => { rr(500, y, 400, h, 46); g.fillStyle = "#4a4468"; g.fill(); ink(24); g.fillStyle = "rgba(255,255,255,.10)"; g.fillRect(530, y + 20, 40, h - 40); g.fillStyle = INK; for (const k of [0.3, 0.7]) { g.beginPath(); g.arc(700, y + k * h, 13, 0, 7); g.fill(); } };
  if (o.loose) { strap(20, 260); strap(720, 260); } else { strap(255, 120); strap(625, 120); }
  rr(330, 185, 740, 630, 130); const m = g.createLinearGradient(330, 185, 1070, 815); m.addColorStop(0, "#fffaf0"); m.addColorStop(0.5, "#dcd2c4"); m.addColorStop(1, "#a89cae"); g.fillStyle = m; g.fill(); ink(28);
  rr(1062, 430, 56, 140, 22); g.fillStyle = "#f2b53c"; g.fill(); ink(20);
  rr(392, 247, 616, 506, 82); g.fillStyle = "#17142a"; g.fill(); ink(18); g.save(); rr(392, 247, 616, 506, 82); g.clip();
  const gl = g.createRadialGradient(700, 500, 20, 700, 500, 400); gl.addColorStop(0, col + "38"); gl.addColorStop(1, col + "00"); g.fillStyle = gl; g.fillRect(392, 247, 616, 506);
  const n = [...o.text].reduce((s, c) => s + (c === ":" ? 0.37 : 0.69), 0), h = Math.min(o.top ? 205 : 250, 530 / n); led(g, o.text, 700, o.top ? 492 : o.label ? 480 : 505, h, col);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; if (o.label) { g.font = `900 ${Math.min(84, 700 / o.label.length)}px "Arial Black", Arial`; g.fillText(o.label, 700, 676); }
  if (o.top) { g.font = `900 ${Math.min(58, 760 / o.top.length)}px "Arial Black", Arial`; g.globalAlpha = 0.9; g.fillText(o.top, 700, 316); g.globalAlpha = 1; }
  g.fillStyle = "rgba(255,255,255,.10)"; g.beginPath(); g.moveTo(392, 247); g.lineTo(640, 247); g.lineTo(470, 753); g.lineTo(392, 753); g.fill(); g.restore();
};
/** the watch in close-up, pinned to the lens so it stays razor sharp */
export const bigWatch = (out: Stage, cam: CamX, o: WatchOpts, u = 0, v = 0.08, size = 1.5, rot = -0.05) => pin(out, cam, `bw|${JSON.stringify(o)}`, 1400, 1000, (p) => fxWatch(p, o), u, v, size, rot);
/** seconds -> 0:03:00 */
export const clock = (s: number) => { const n = Math.max(0, Math.ceil(s - 1e-6)), d = (k: number) => String(k).padStart(2, "0"); return n >= 3600 ? `${d(Math.floor(n / 3600))}:${d(Math.floor(n / 60) % 60)}:${d(n % 60)}` : `${d(Math.floor(n / 60))}:${d(n % 60)}`; };

/** time that flows from a to b between t0 and t1: glowing digits on a waving path. n = digits a second */
export const flow = (out: Stage, t: number, a: V3, b: V3, t0: number, t1: number, o: { n?: number; col?: string; size?: number; lift?: number; dur?: number; spread?: number } = {}) => {
  const n = o.n ?? 30, D = o.dur ?? 0.55, col = o.col ?? GREEN;
  for (let k = Math.max(0, Math.ceil((t - D - t0) * n)); k <= (t - t0) * n; k++) {
    const s = t0 + k / n, u = (t - s) / D; if (s > t1 || u < 0 || u > 1) continue; const r = (m: number) => { const v = Math.sin(k * 127.1 + m * 311.7) * 43758.5; return v - Math.floor(v) - 0.5; }, sp = (o.spread ?? 0.3) * Math.sin(Math.PI * u), c = Math.floor((r(1) + 0.5) * 10) % 10;
    card(out, `mote|${c}|${col}`, 120, 160, (p) => { led(p.g, String(c), 60, 80, 92, "#17142a", "rgba(0,0,0,0)", 2.5); led(p.g, String(c), 60, 80, 92, col, "rgba(0,0,0,0)"); }, [a[0] + (b[0] - a[0]) * u + sp * r(2), a[1] + (b[1] - a[1]) * u + (o.lift ?? 0.25) * 4 * u * (1 - u) + sp * r(3), a[2] + (b[2] - a[2]) * u + 0.1 + 0.2 * r(4)], (o.size ?? 0.13) * (0.7 + 0.7 * Math.sin(Math.PI * u)), r(5) * 0.6, true);
  }
};

// ---------------- props ----------------
/** 700 x 700: newborn in a blanket, one fist up, already on the clock. wake 0 asleep .. 1 awake */
export const baby = (p: Pen, o: { wake?: number; fist?: number; /** null = no watch */ text?: string | null } = {}) => {
  const g = p.g, u = o.wake ?? 0, f = (o.fist ?? 0) * 26, skin = "#ffe7c8", ink = (w = 15) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
  g.fillStyle = "#8fd0e8"; g.beginPath(); g.moveTo(90, 690); g.bezierCurveTo(70, 470, 190, 400, 330, 400); g.bezierCurveTo(470, 400, 590, 470, 570, 690); g.closePath(); g.fill(); ink(); g.fillStyle = "rgba(255,255,255,.5)"; for (const [x, y] of [[170, 560], [270, 620], [400, 600], [500, 560], [330, 520]]) { g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(500, 500); g.quadraticCurveTo(570, 420 - f, 560, 270 - f); g.strokeStyle = INK; g.lineWidth = 84; g.lineCap = "round"; g.stroke(); g.strokeStyle = skin; g.lineWidth = 56; g.stroke();
  g.fillStyle = skin; g.beginPath(); g.ellipse(560, 210 - f, 46, 43, 0, 0, 7); g.fill(); ink(13);
  g.beginPath(); g.ellipse(310, 270, 200, 182, 0, 0, 7); g.fillStyle = skin; g.fill(); ink(17); g.fillStyle = "rgba(255,130,120,.35)"; for (const x of [180, 440]) { g.beginPath(); g.ellipse(x, 320, 34, 24, 0, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(300, 92); g.bezierCurveTo(280, 30, 360, 20, 350, 62); ink(16);
  for (const x of [235, 385]) { if (u < 0.5) { g.beginPath(); g.arc(x, 252, 30, 0.25, 2.9); ink(13); } else { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, 250, 38, 44, 0, 0, 7); g.fill(); ink(11); g.fillStyle = INK; g.beginPath(); g.arc(x + 12, 246, 19, 0, 7); g.fill(); } }
  g.fillStyle = "#ff7a8a"; g.beginPath(); g.ellipse(310, 362, 50, 36, 0, 0, 7); g.fill(); ink(12); g.beginPath(); g.arc(310, 362, 15, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); ink(9);
  // the watch is far too big for the arm
  if (o.text !== null) { g.save(); g.translate(562, 330 - f); g.rotate(0.08); g.fillStyle = "#4a4468"; g.beginPath(); g.roundRect(-52, -84, 104, 168, 24); g.fill(); ink(12); g.fillStyle = "#f2ead8"; g.beginPath(); g.roundRect(-118, -66, 236, 132, 38); g.fill(); ink(14); g.fillStyle = "#17142a"; g.beginPath(); g.roundRect(-96, -46, 192, 92, 22); g.fill(); led(g, o.text ?? "80:00", 0, 0, 58, GREEN); g.restore(); }
};
/** 500 x 420 */
export const fxBurger = (p: Pen, bite = false) => {
  const g = p.g, ink = (w = 15) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.stroke(); }, lay = (y: number, h: number, w: number, c: string) => { g.beginPath(); g.roundRect(250 - w / 2, y, w, h, h / 2); g.fillStyle = c; g.fill(); ink(12); };
  g.beginPath(); g.roundRect(65, 300, 370, 84, [18, 18, 52, 52]); g.fillStyle = "#e8a050"; g.fill(); ink(); lay(252, 62, 400, "#7a3f2a"); g.beginPath(); g.moveTo(70, 252); for (let i = 0; i <= 6; i++) g.lineTo(70 + i * 60, i % 2 ? 300 : 252); g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); ink(10); lay(212, 40, 404, "#e2453c"); lay(184, 40, 424, "#6fc04a");
  g.beginPath(); g.moveTo(60, 200); g.bezierCurveTo(55, 20, 445, 20, 440, 200); g.closePath(); g.fillStyle = "#f0ae58"; g.fill(); ink(); g.fillStyle = "#fff3d0"; for (const [x, y] of [[170, 110], [240, 80], [320, 105], [205, 150], [290, 150], [370, 155]]) { g.beginPath(); g.ellipse(x, y, 13, 8, 0.5, 0, 7); g.fill(); }
  if (bite) { g.globalCompositeOperation = "destination-out"; for (const [x, y, r] of [[440, 130, 70], [450, 220, 66], [440, 310, 64]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalCompositeOperation = "source-over"; }
};
/** 400 x 210 banknote */
export const fxCash = (p: Pen) => { const g = p.g; g.beginPath(); g.roundRect(14, 14, 372, 182, 20); g.fillStyle = "#8fd08a"; g.fill(); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#3f8a4a"; g.lineWidth = 8; g.strokeRect(42, 40, 316, 130); g.beginPath(); g.ellipse(200, 105, 54, 54, 0, 0, 7); g.fillStyle = "#dff4d0"; g.fill(); g.stroke(); g.fillStyle = "#2f6a3a"; g.font = `900 78px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 200, 110); };
/** 300 x 220 sleepy letters */
export const fxZ = (p: Pen) => { const g = p.g; g.font = `900 150px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText("Z", 150, 112); g.fillStyle = "#e8f0ff"; g.fillText("Z", 150, 112); };
/** 600 x 700 empty coat, for coats that are thrown off or handed over */
export const fxCoat = (p: Pen, c = SLEEPER.jacket) => { const g = p.g, ink = (w = 18) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.stroke(); }; g.fillStyle = c;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 110, 90); g.quadraticCurveTo(300 + s * 270, 170, 300 + s * 262, 400); g.lineTo(300 + s * 178, 410); g.lineTo(300 + s * 130, 240); g.closePath(); g.fill(); ink(); }
  g.beginPath(); g.moveTo(190, 80); g.lineTo(410, 80); g.quadraticCurveTo(450, 380, 490, 660); g.quadraticCurveTo(300, 700, 110, 660); g.quadraticCurveTo(150, 380, 190, 80); g.fill(); ink(); g.beginPath(); g.moveTo(300, 200); g.lineTo(300, 676); ink(10); g.beginPath(); g.moveTo(200, 80); g.lineTo(300, 210); g.lineTo(400, 80); g.closePath(); g.fillStyle = "#f2b53c"; g.fill(); ink(14);
  g.fillStyle = "#ffe9a8"; for (const y of [290, 390, 490]) for (const x of [262, 338]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); ink(7); } };
/** 1000 x 1200 court paper: a head line, one huge number, a stamp that lands (0..1) */
export const fxSentence = (p: Pen, big: string, unit: string, stamp = 0) => { const g = p.g, tx = (s: string, y: number, px: number, c: string) => { g.font = `900 ${px}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(s, 500, y); };
  g.beginPath(); g.roundRect(60, 40, 880, 1110, 26); g.fillStyle = "#f8eed6"; g.fill(); g.strokeStyle = INK; g.lineWidth = 26; g.stroke(); g.fillStyle = "#2c3564"; g.fillRect(73, 53, 854, 170); tx("TIME BANK", 142, 104, "#f2c84a"); tx("SENTENCE", 330, 92, "#4a4468"); tx(big, 560, 330, "#c9302c"); tx(unit, 790, 150, "#c9302c");
  g.fillStyle = "#cbbfa8"; for (const [y, w] of [[930, 620], [985, 540], [1040, 580]]) g.fillRect(150, y, w, 20);
  if (stamp > 0) { g.save(); g.translate(690, 965); g.rotate(-0.22); const k = 1 + 1.2 * (1 - stamp); g.scale(k, k); g.globalAlpha = Math.min(1, stamp * 1.5); g.strokeStyle = "#1f8a4a"; g.lineWidth = 18; g.strokeRect(-205, -75, 410, 150); g.fillStyle = "rgba(248,238,214,.85)"; g.fillRect(-196, -66, 392, 132); g.font = `900 92px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1f8a4a"; g.fillText("GUILTY", 0, 6); g.restore(); } };
/** 300 x 300 small loose watch, for watches that rain on the street */
export const fxDrop = (p: Pen, c: string, text = "00:00") => { const g = p.g, ink = (w: number) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); }; g.beginPath(); g.roundRect(100, 10, 100, 280, 26); g.fillStyle = c; g.fill(); ink(12); g.beginPath(); g.roundRect(50, 78, 200, 144, 42); g.fillStyle = "#f2ead8"; g.fill(); ink(14); g.beginPath(); g.roundRect(72, 98, 156, 104, 26); g.fillStyle = "#17142a"; g.fill(); led(g, text, 150, 150, 46, "#ff6a5a"); };
/** a snoring Z every 0.9 s that floats up from a point */
export const snore = (out: Stage, t: number, at: V3, t1 = 1e9) => { for (let k = Math.floor(t / 0.9) - 2; k <= t / 0.9; k++) { const s = k * 0.9, u = (t - s) / 1.7; if (u < 0 || u > 1 || s > t1) continue; card(out, "zz", 300, 220, fxZ, [at[0] + 0.25 * u + 0.05 * Math.sin(u * 7), at[1] + 0.6 * u, at[2] + 0.05], 0.34 * clamp01(u * 5) * (1 - clamp01((u - 0.75) / 0.25)) * (0.6 + 0.6 * u), 0.15); } };
export { TOON, spring, q, clamp01, pin };
