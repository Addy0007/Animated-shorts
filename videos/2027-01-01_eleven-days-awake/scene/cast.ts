// Who acts in each shot. LEO = the kid who stays awake, TOON and MAX = the friends with the log, SCIENTIST = the sleep researcher.
import { Beat, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { INK, LEO, MAX, Pen, SCIENTIST, TOON } from "../../../src/library/characters/people";
import { type ActOpts, type CamX, act, add, card, led, shout, snore } from "../../../src/library/characters/watches";
import { ARC, ASK, BED, CUT, DEN, FALL, FORGOT, WIN, type V3 } from "./story";
export type { CamX };

/** clipboard with the log, 640 x 500: u = lines written so far (2.4 = the third one is being written). With a sleeve colour the writer's
 *  arm comes round the board and his pencil follows the line; the other thumb holds the edge */
const fxLog = (p: Pen, u: number, sleeve = "") => {
  const g = p.g, rr = (x: number, y: number, w: number, h: number, r: number, f: string, lw = 14) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
  g.translate(60, 10); rr(20, 30, 360, 430, 26, "#a8683a"); rr(48, 70, 304, 364, 10, "#fffaf0", 9); rr(140, 12, 120, 62, 16, "#c8d0dc");
  const n = Math.min(5, Math.floor(u)), end = (i: number) => (i % 3 === 2 ? 220 : 312), k = Math.min(1, u - n), tip: [number, number] = [82 + (end(n) - 82) * k, 124 + n * 48], l = (a: number[], b: number[], c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  g.lineCap = "round"; for (let i = 0; i < n; i++) l([82, 124 + i * 48], [end(i), 124 + i * 48], "#3a5ac0", 15); if (k > 0.03) l([82, tip[1]], tip, "#3a5ac0", 15);
  const mitt = (x: number, y: number) => { g.beginPath(); g.ellipse(x, y, 40, 37, 0, 0, 7); g.fillStyle = "#fff5e6"; g.fill(); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); };
  mitt(22, 300); if (!sleeve) return;
  const h = [tip[0] + 46, tip[1] + 56], arm = (c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(450, 90); g.quadraticCurveTo(545, 330, h[0] + 10, h[1] + 4); g.stroke(); g.beginPath(); g.arc(450, 90, w / 2 + 13, 0, 7); g.fillStyle = c; g.fill(); };
  arm(INK, 58); arm(sleeve, 32); l([tip[0] + 4, tip[1] - 2], [tip[0] + 104, tip[1] + 2 - 74], INK, 30); l([tip[0] + 20, tip[1] - 14], [tip[0] + 104, tip[1] + 2 - 74], "#ffc93a", 16); mitt(h[0], h[1] - 18);
};
/** alarm clock with red digits, 1000 x 560 */
const fxClock = (p: Pen, text: string) => {
  const g = p.g, rr = (x: number, y: number, w: number, h: number, r: number, f: string, lw = 22) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
  rr(150, 470, 110, 60, 20, "#5a3f8a"); rr(740, 470, 110, 60, 20, "#5a3f8a"); rr(40, 50, 920, 440, 90, "#8a5ad0"); rr(100, 110, 800, 320, 46, "#1a1024", 16); led(g, text, 500, 232, 170, "#ff5a4a");
  g.fillStyle = "#ff9a80"; g.font = `900 62px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HOURS AWAKE", 500, 378);
};
/** w = width of the board itself */
const log = (out: Stage, p: V3, u: number, w = 0.42, rot = -0.06, sleeve = "") => { const k = Math.round(Math.min(6, u) * 10) / 10; card(out, `log|${k}|${sleeve}`, 640, 500, (q) => fxLog(q, k, sleeve), add(p, 0.15 * w, 0, 0), 1.6 * w, rot); };
const GRIP: [number, number] = [-0.3, 0.42], SLV = { toon: "#d9802c", max: "#1f9a94" };
/** how worn out he is, shot by shot: day 10 is the arcade */
const WORN: Record<number, number> = { 1: 0.6, 3: 0.6, 4: 0.35, 5: 0.35, 6: 0.75, 7: 0.75, 8: 0.9, 9: 1, 10: 1, 11: 1 };
/** he tips over the edge of the bed like a plank. a = angle from upright. Until it hits the edge his feet stay on the floor; then he pivots on the edge
 *  and slides on, lands at FALL + 0.34, bounces twice, smaller each time, and lies still */
const EDGE: [number, number] = [-1.03, 0.96], HIP = 0.25, A0 = 0.26;
const plank = (t: number) => {
  const hitS = (EDGE[1] + HIP * Math.sin(A0)) / Math.cos(A0), x0 = EDGE[0] - hitS * Math.sin(A0) - HIP * Math.cos(A0), T0 = FALL - 0.28, T1 = FALL + 0.08, T2 = FALL + 0.34, END = 1.53;
  if (t < T1) { const back = -0.07 * Math.sin(Math.PI * clamp01((t - T0 + 0.24) / 0.3)) ** 2, u = clamp01((t - T0) / (T1 - T0)); return { a: back + A0 * u ** 2.4, x: x0, y: 0 }; }
  const u = clamp01((t - T1) / (T2 - T1)), f = 0.55 * u + 0.45 * u * u, a = A0 + (END - A0) * f, r = HIP - 0.1 * f, s = hitS + (-0.1 - hitS) * f, q = t - T2;
  const hop = (q0: number, len: number, h: number) => (q > q0 && q < q0 + len ? h * 4 * ((q - q0) / len) * (1 - (q - q0) / len) : 0), up = hop(0, 0.2, 0.13) + hop(0.2, 0.12, 0.035);
  return { a: a - 0.9 * up, x: EDGE[0] - s * Math.sin(a) - r * Math.cos(a), y: EDGE[1] - s * Math.cos(a) + r * Math.sin(a) + up };
};

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }, T = CUT[id - 1]; setLightName("day");
  const kid = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 70, { ...LEO, worn: WORN[id] }, "leo", p, b, { stare: true, ...e });
  const toon = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 10, TOON, "toon", p, b, e);
  const max = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 31, MAX, "max", p, b, e);
  const doc = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 52, SCIENTIST, "doc", p, b, e);
  const K = add(DEN, -0.45, 0, -0.8);
  if (id === 1) {
    toon(add(DEN, 0.52, 0, -1.25), [{ t: 0, expr: "suspicious", L: "hips", R: "chin", look: -0.8 }, { t: 1.15, expr: "smug", look: -0.9 }]);
    kid(add(DEN, -0.16, 0, -0.5), [{ t: 0, expr: "terror", L: [-0.33, -0.34], R: [0.33, -0.34], lean: -3 }, { t: 0.45, L: [-0.38, -0.44], R: [0.38, -0.44], speed: 1.8, lean: 2 }, { t: 1.15, expr: "panic", L: [-0.34, -0.36], R: [0.34, -0.36], look: 0.5, hop: 0.05, speed: 1.6 }]);
  }
  if (id === 2) {
    const n = Math.min(6, 1 + (t - T) / 0.33);
    max(add(DEN, 0.62, 0, -1.1), [{ t: T, expr: "neutral", L: GRIP, R: [0.42, 0.5], look: -0.5 }, { t: 3.45, expr: "suspicious", look: -0.9 }]); log(out, add(DEN, 0.58, 0.72, -0.96), n, 0.42, -0.06, SLV.max);
    toon(add(DEN, -0.42, 0, -0.9), [{ t: T, expr: "smile", L: GRIP, R: [0.42, 0.5], look: 0 }, { t: 3.1, R: "pointUp", pointR: true, expr: "smug", speed: 1.5 }]); log(out, add(DEN, -0.43, 0.5, -0.76), Math.min(4, n + 1), 0.36, 0.06, t < 3.1 ? SLV.toon : "");
  }
  if (id === 3) {
    toon(add(DEN, 0.78, 0, -1.2), [{ t: T, expr: "grin", L: "out", R: "hips", look: -0.5 }]); max(add(DEN, -0.78, 0, -1.2), [{ t: T, expr: "smile", L: "hips", R: "out", look: 0.5 }]);
    kid(add(DEN, 0, 0, -0.8), [{ t: T, expr: "dazed", L: "slump", R: "slump", crouch: 0.3 }, { t: 4.8, expr: "grin", L: "cheer", R: "cheer", crouch: 0, hop: 0.1, speed: 1.6 }]);
  }
  if (id === 4) {
    const hits = [6.5, 7.05, 7.6, 8.15, 8.6], HX = 0.56, press = (k: number) => hits.reduce((m, h, i) => (i % 2 === k ? Math.max(m, clamp01(1 - Math.abs(t - h - 0.03) / 0.1)) : m), 0); // a flipper button under each hand, pressed on the hit
    doc(add(ARC, 0.62, 0, -0.95), [{ t: T, expr: "smug", L: "hips", R: "chin", look: -0.7 }, { t: 7.6, expr: "nervous", R: "head", speed: 1.5 }, { t: 8.35, expr: "shock", L: "head", speed: 1.5 }]);
    for (const k of [0, 1]) card(out, "flip", 240, 200, (q) => { const g = q.g; g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = "#5df0a0"; g.beginPath(); g.roundRect(14, 20, 212, 170, 50); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(80, 52, 38, 12, 0, 0, 7); g.fill(); }, add(ARC, -0.5 + (k ? 1 : -1) * 0.3, 1.0 - 0.035 * press(k), -0.56), 0.2);
    kid(add(ARC, -0.5, 0, -0.47), [{ t: T, expr: "stern", L: [-HX, 0.13 + 0.07 * press(0)], R: [HX, 0.13 + 0.07 * press(1)], look: 0.2 }, { t: 7.05, expr: "grin" }, { t: 8.24, expr: "mean", lean: 4 }]);
    const u = (t - T) * 1.9, x = -0.35 + 0.75 * Math.abs((u % 2) - 1), z = 0.15 + 0.5 * Math.abs(((u * 1.37) % 2) - 1); // the ball runs over the glowing table
    card(out, "ball", 200, 200, (q) => { const g = q.g, r = g.createRadialGradient(76, 70, 8, 100, 100, 84); r.addColorStop(0, "#fff"); r.addColorStop(1, "#8a94b0"); g.fillStyle = r; g.beginPath(); g.arc(100, 100, 78, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); }, add(ARC, x - 0.3, 1.02, z - 0.2), 0.15);
    hits.forEach((h, k) => { const s = (t - h) / 0.3; if (s > 0 && s < 1) card(out, `pop${k % 2}`, 300, 300, (q) => { const g = q.g; g.fillStyle = k % 2 ? "#ffd23a" : "#5df0ff"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 62 : 138; g.lineTo(150 + r * Math.cos(a), 150 + r * Math.sin(a)); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); }, add(ARC, [-0.62, 0.08, -0.4, 0.14, -0.2][k], 1.12, 0.1), 0.34 * Math.sin(Math.PI * s), 0.4 * k); });
  }
  if (id === 5) {
    doc(add(ARC, 0.42, 0, -1.3), [{ t: T, expr: "shock", L: "head", R: "head", look: -0.6 }]);
    kid(add(ARC, -0.5, 0, -0.8), [{ t: T, expr: "grin", L: "hips", R: "hips" }, { t: WIN, expr: "laugh", L: "cheer", R: "cheer", hop: 0.11, speed: 1.8 }]); shout(out, cam, t, WIN, "WINS!", 0.1, 0.66, 0.8, "#ffd23a", -0.05);
  }
  if (id === 6) {
    toon(add(DEN, 1.15, 0, -1.7), [{ t: T, expr: "smug", L: GRIP, R: [0.42, 0.5], look: -0.7 }]); log(out, add(DEN, 1.14, 0.5, -1.56), Math.min(5.9, 3 + (t - T) / 0.8), 0.36, -0.06, SLV.toon);
    doc(add(DEN, 0.48, 0, -0.95), [{ t: T, expr: "smile", L: "hips", R: "chin", look: -0.7 }, { t: ASK, R: "pointUp", pointR: true, expr: "grin", speed: 1.4 }, { t: 13.0, expr: "suspicious", R: [0.2, 0.3] }]);
    kid(K, [{ t: T, expr: "tired", L: "slump", R: "slump", crouch: 0.25, look: 0.6 }, { t: 11.0, expr: "grin", L: "hips", R: "stop", crouch: 0, speed: 1.4 }, { t: 12.37, expr: "suspicious", R: "think", look: 0 }, { t: 12.95, expr: "smug", R: "pointUp", pointR: true, speed: 1.5 }]);
  }
  if (id === 7) kid(K, [{ t: T, expr: "grin", L: "hips", R: "pointUp", pointR: true }, { t: 14.68, expr: "nervous", R: "chin", speed: 1.5 }, { t: 15.1, expr: "suspicious", R: "think" }]);
  if (id === 8) {
    doc(add(DEN, 0.62, 0, -1.5), [{ t: T, expr: "suspicious", L: "hips", R: "chin", look: -0.8 }, { t: 17.1, expr: "shock", speed: 1.4 }]);
    kid(K, [{ t: T, expr: "deadpan", L: "hang", R: "think", look: 0 }, { t: FORGOT, expr: "dazed", L: "shrug", R: "shrug", speed: 1.3 }, { t: 17.61, expr: "smile" }]);
  }
  if (id === 9) {
    kid(add(BED, 0, 0, -0.2), [{ t: T, expr: "tired", L: "slump", R: "slump", crouch: 0.1 }, { t: 19.43, expr: "asleep", head: 7 }, { t: 20.04, expr: "terror", head: 0, speed: 1.8 }]);
    const n = Math.round(200 + 64 * smooth((t - 18.5) / 0.95)); pin(out, cam, `clk|${n}`, 1000, 560, (q) => fxClock(q, String(n)), 0, 0.68, 1.05, -0.03);
  }
  if (id === 10) {
    const b = plank(t), LAND = FALL + 0.34;
    kid(add(BED, b.x, b.y, -1.3), [{ t: T, expr: "tired", L: "slump", R: "slump" }, { t: 20.85, expr: "asleep", head: 6 }, { t: LAND - 0.02, L: [-0.75, 0.35], head: -5, speed: 1.8 }, { t: LAND + 0.2, L: [-0.42, 0.8], head: 0 }], { roll: -b.a, stare: false, shadow: t < FALL + 0.08 });
  }
  if (id === 11) {
    kid(add(BED, 0, -0.28, -2.35), [{ t: T, expr: "asleep", L: "hug", R: "hug", head: 6 }], { stare: false, shadow: false, roll: 0.14 }); snore(out, t, add(BED, 0.3, 1.4, -2.2));
    const n = 1 + (Math.min(t, 23.2) - T) / 0.4; toon(add(BED, 1.3, 0, -1.5), [{ t: T, expr: "tired", L: GRIP, R: [0.42, 0.5], look: -0.7 }, { t: 23.2, expr: "shock", look: 0, speed: 1.5 }]); log(out, add(BED, 1.29, 0.5, -1.36), n, 0.36, -0.06, SLV.toon);
  }
  if ([1, 2, 8].includes(id)) focusVeil(out, cam, add(DEN, 0, 1.2, -1.5), 0.4);
  return out;
};
