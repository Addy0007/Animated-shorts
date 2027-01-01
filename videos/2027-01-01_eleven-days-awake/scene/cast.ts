// Who acts in each shot. LEO = the kid who stays awake, TOON and MAX = the friends with the log, SCIENTIST = the sleep researcher.
import { Beat, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { INK, LEO, MAX, Pen, SCIENTIST, TOON } from "../../../src/library/characters/people";
import { type ActOpts, type CamX, act, add, card, led, shout, snore } from "../../../src/library/characters/watches";
import { ARC, ASK, BED, CUT, DEN, FALL, FORGOT, WIN, type V3 } from "./story";
export type { CamX };

/** clipboard with the log, 400 x 480; n = lines written so far */
const fxLog = (p: Pen, n: number) => {
  const g = p.g, rr = (x: number, y: number, w: number, h: number, r: number, f: string, lw = 14) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
  rr(20, 30, 360, 430, 26, "#a8683a"); rr(48, 70, 304, 364, 10, "#fffaf0", 9); rr(140, 12, 120, 62, 16, "#c8d0dc");
  g.strokeStyle = "#3a5ac0"; g.lineWidth = 15; g.lineCap = "round"; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(82, 124 + i * 48); g.lineTo(i % 3 === 2 ? 220 : 312, 124 + i * 48); g.stroke(); }
};
/** alarm clock with red digits, 1000 x 560 */
const fxClock = (p: Pen, text: string) => {
  const g = p.g, rr = (x: number, y: number, w: number, h: number, r: number, f: string, lw = 22) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
  rr(150, 470, 110, 60, 20, "#5a3f8a"); rr(740, 470, 110, 60, 20, "#5a3f8a"); rr(40, 50, 920, 440, 90, "#8a5ad0"); rr(100, 110, 800, 320, 46, "#1a1024", 16); led(g, text, 500, 232, 170, "#ff5a4a");
  g.fillStyle = "#ff9a80"; g.font = `900 62px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HOURS AWAKE", 500, 378);
};
const log = (out: Stage, p: V3, n: number, w = 0.42, rot = -0.06) => card(out, `log|${n}`, 400, 480, (q) => fxLog(q, n), p, w, rot);

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }, T = CUT[id - 1]; setLightName("day");
  const kid = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 70, LEO, "leo", p, b, { stare: true, ...e });
  const toon = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 10, TOON, "toon", p, b, e);
  const max = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 31, MAX, "max", p, b, e);
  const doc = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 52, SCIENTIST, "doc", p, b, e);
  const K = add(DEN, -0.45, 0, -0.8);
  if (id === 1) {
    toon(add(DEN, 0.52, 0, -1.25), [{ t: 0, expr: "suspicious", L: "hips", R: "chin", look: -0.8 }, { t: 1.15, expr: "smug", look: -0.9 }]);
    kid(add(DEN, -0.16, 0, -0.5), [{ t: 0, expr: "terror", L: [-0.33, -0.34], R: [0.33, -0.34], lean: -3 }, { t: 0.45, L: [-0.38, -0.44], R: [0.38, -0.44], speed: 1.8, lean: 2 }, { t: 1.15, expr: "panic", L: [-0.34, -0.36], R: [0.34, -0.36], look: 0.5, hop: 0.05, speed: 1.6 }]);
  }
  if (id === 2) {
    const n = Math.min(6, 1 + Math.floor((t - T) / 0.33));
    max(add(DEN, 0.62, 0, -1.1), [{ t: T, expr: "neutral", L: [-0.16, 0.42], R: [0.2, 0.36], look: -0.5 }, { t: 3.45, expr: "suspicious", look: -0.9 }]); log(out, add(DEN, 0.58, 0.72, -0.96), n);
    toon(add(DEN, -0.42, 0, -0.9), [{ t: T, expr: "smile", L: [-0.16, 0.42], R: [0.2, 0.36], look: 0 }, { t: 3.1, R: "pointUp", pointR: true, expr: "smug", speed: 1.5 }, { t: 3.8, R: [0.2, 0.36], expr: "grin" }]); log(out, add(DEN, -0.43, 0.5, -0.76), Math.min(6, n + 1), 0.36, 0.06);
  }
  if (id === 3) {
    toon(add(DEN, 0.78, 0, -1.2), [{ t: T, expr: "grin", L: "out", R: "hips", look: -0.5 }]); max(add(DEN, -0.78, 0, -1.2), [{ t: T, expr: "smile", L: "hips", R: "out", look: 0.5 }]);
    kid(add(DEN, 0, 0, -0.8), [{ t: T, expr: "dazed", L: "slump", R: "slump", crouch: 0.3 }, { t: 4.8, expr: "grin", L: "cheer", R: "cheer", crouch: 0, hop: 0.1, speed: 1.6 }]);
  }
  if (id === 4) {
    const hits = [6.5, 7.05, 7.6, 8.15, 8.6], L0 = (k: number) => (Math.floor((t - T) / 0.28) % 2 === k ? 0.72 : 0.6);
    doc(add(ARC, 0.62, 0, -0.95), [{ t: T, expr: "smug", L: "hips", R: "chin", look: -0.7 }, { t: 7.6, expr: "nervous", R: "head", speed: 1.5 }, { t: 8.35, expr: "shock", L: "head", speed: 1.5 }]);
    kid(add(ARC, -0.5, 0, -0.9), [{ t: T, expr: "stern", L: [-0.5, L0(0)], R: [0.5, L0(1)], look: 0.2 }, { t: 7.05, expr: "grin" }, { t: 8.24, expr: "mean", lean: 4 }]);
    const u = (t - T) * 1.9, x = -0.35 + 0.75 * Math.abs((u % 2) - 1), z = 0.15 + 0.5 * Math.abs(((u * 1.37) % 2) - 1); // the ball runs over the glowing table
    card(out, "ball", 200, 200, (q) => { const g = q.g, r = g.createRadialGradient(76, 70, 8, 100, 100, 84); r.addColorStop(0, "#fff"); r.addColorStop(1, "#8a94b0"); g.fillStyle = r; g.beginPath(); g.arc(100, 100, 78, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); }, add(ARC, x - 0.3, 1.02, z - 0.2), 0.15);
    hits.forEach((h, k) => { const s = (t - h) / 0.3; if (s > 0 && s < 1) card(out, `pop${k % 2}`, 300, 300, (q) => { const g = q.g; g.fillStyle = k % 2 ? "#ffd23a" : "#5df0ff"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 62 : 138; g.lineTo(150 + r * Math.cos(a), 150 + r * Math.sin(a)); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); }, add(ARC, [-0.62, 0.08, -0.4, 0.14, -0.2][k], 1.12, 0.1), 0.34 * Math.sin(Math.PI * s), 0.4 * k); });
  }
  if (id === 5) {
    doc(add(ARC, 0.42, 0, -1.3), [{ t: T, expr: "shock", L: "head", R: "head", look: -0.6 }]);
    kid(add(ARC, -0.5, 0, -0.8), [{ t: T, expr: "grin", L: "hips", R: "hips" }, { t: WIN, expr: "laugh", L: "cheer", R: "cheer", hop: 0.11, speed: 1.8 }]); shout(out, cam, t, WIN, "WINS!", 0.1, 0.66, 0.8, "#ffd23a", -0.05);
  }
  if (id === 6) {
    toon(add(DEN, 1.15, 0, -1.7), [{ t: T, expr: "smug", L: [-0.16, 0.42], R: [0.2, 0.36], look: -0.7 }]); log(out, add(DEN, 1.14, 0.5, -1.56), 6, 0.36);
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
    const u = clamp01((t - FALL) / 0.34), f = u * u; // stands, then tips over like a plank
    kid(add(BED, -1.28 + 0.16 * f, 1.06 * Math.sqrt(u), -1.3), [{ t: T, expr: "tired", L: "slump", R: "slump" }, { t: 21.1, expr: "asleep" }], { roll: -1.45 * f, stare: false, shadow: u < 0.2 });
  }
  if (id === 11) {
    kid(add(BED, 0, -0.28, -2.35), [{ t: T, expr: "asleep", L: "hug", R: "hug", head: 6 }], { stare: false, shadow: false, roll: 0.14 }); snore(out, t, add(BED, 0.3, 1.4, -2.2));
    const n = 1 + Math.floor((t - T) / 0.4); toon(add(BED, 1.3, 0, -1.5), [{ t: T, expr: "tired", L: [-0.16, 0.42], R: [0.2, 0.36], look: -0.7 }, { t: 23.2, expr: "shock", look: 0, speed: 1.5 }]); log(out, add(BED, 1.29, 0.5, -1.36), Math.min(6, n), 0.36);
  }
  if ([1, 2, 8].includes(id)) focusVeil(out, cam, add(DEN, 0, 1.2, -1.5), 0.4);
  return out;
};
