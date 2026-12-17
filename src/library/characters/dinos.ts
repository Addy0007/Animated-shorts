// Prehistoric cast (our own designs): T-Rex, long-neck sauropod, a shrew-sized early mammal, Russell-style
// "dinosauroid", plus props (fern, crown, sheet). Same construction as people.ts: flat fills, plum ink, soft crescents.
// WIDE drawings (trex, sauropod) use a 1500 x 1000 design space, soles at y = 975 (world.ts gives them a wide card).
// Narrow ones (shrew, dinosauroid, fern) use the usual 600 x 1000.
import { Pen, INK, shade, mul, blobPts, thickAngle } from "./people";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const DEF_LIGHT = rad(-120);
/** quadratic curve through (near) k */
const curve = (a: P2, k: P2, b: P2, n = 12): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return out;
};
const rot = (pts: P2[], a: number, c: P2): P2[] => pts.map(([x, y]) => [c[0] + (x - c[0]) * Math.cos(a) - (y - c[1]) * Math.sin(a), c[1] + (x - c[0]) * Math.sin(a) + (y - c[1]) * Math.cos(a)]);
const blob = (p: Pen, pts: P2[], col: string, light: number, R: number, ow: number) => {
  p.shadedFill(pts, col, mul(col, [0.68, 0.7, 0.8]), light, R);
  p.inkRing(pts, ow, thickAngle(light));
};

export type DinoExpr = "neutral" | "happy" | "shock" | "smug" | "scared";
const eye = (p: Pen, x: number, y: number, r: number, expr: DinoExpr, look = 0, skin = "#5fae4e") => {
  if (expr === "happy") { p.arc(x, y + r * 0.2, r * 0.8, r * 0.7, 200, 340, r * 0.32); return; }
  const big = expr === "shock" || expr === "scared" ? 1.3 : 1;
  p.ell(x, y, r * big, r * big, "#ffffff", r * 0.28);
  p.dot(x + r * 0.35 * look + r * 0.15, y + (expr === "smug" ? r * 0.3 : 0), r * 0.42 * (expr === "shock" ? 0.75 : 1));
  if (expr === "smug") { p.ell(x, y, r * 1.02, r * 1.02, skin, 0, 180, 360); p.stroke([[x - r * 1.1, y], [x + r * 1.1, y]], r * 0.3); }
};

export type TrexOpts = {
  phase?: number; walk?: number; roar?: number; expr?: DinoExpr; bob?: number; arms?: number; head?: number; look?: number;
  col?: string; light?: number;
};
/** T-Rex, side view facing right. walk 0/1 blends a stride (phase 0..1), roar opens the jaw, head tilts (deg),
 *  arms 0..1 waves the tiny arms up, bob lifts the whole body (dance). */
export const trex = (p: Pen, o: TrexOpts = {}) => {
  const { phase = 0, walk = 0, roar = 0, expr = "neutral", bob = 0, arms = 0, head = 0, look = 0, col = "#5fae4e", light = DEF_LIGHT } = o;
  const ow = 12, belly = "#d4e8a0", dark = shade(col, 0.72), by = -bob;
  const st = Math.sin(phase * Math.PI * 2) * walk;
  const leg = (hip: P2, swing: number, c: string) => {
    const knee: P2 = [hip[0] - 20 + swing * 40, hip[1] + 150], ank: P2 = [hip[0] - 50 + swing * 70, 925 - Math.max(0, -swing) * 40];
    p.ell(hip[0], hip[1], 105, 135, c, ow, 0, 360, rad(-15));
    p.line([knee, ank], c, 52);
    p.poly([[ank[0] - 40, ank[1] - 10], [ank[0] + 30, ank[1] - 18], [ank[0] + 105, 960 - Math.max(0, -swing) * 40], [ank[0] + 110, 975 - Math.max(0, -swing) * 40], [ank[0] - 45, 975 - Math.max(0, -swing) * 40]], c, ow);
    for (const k of [0, 1, 2]) p.poly([[ank[0] + 70 + k * 14, 958 - Math.max(0, -swing) * 40], [ank[0] + 100 + k * 14, 970 - Math.max(0, -swing) * 40], [ank[0] + 70 + k * 14, 975 - Math.max(0, -swing) * 40]], "#f6ecd2", 5);
  };
  const hr = rad(head - 8 * roar), nc: P2 = [960, 440 + by];
  leg([640, 650 + by], -st, dark);
  // tail
  const tail: P2[] = [...curve([560, 470 + by], [300, 430 + by], [40, 470 + by - 30 * st]), ...curve([50, 495 + by - 30 * st], [300, 560 + by], [600, 650 + by])];
  p.poly(tail, col, ow);
  p.poly(rot([[860, 400 + by], [1000, 300 + by], [1060, 400 + by], [940, 600 + by]], hr, nc), col, ow);
  // body
  const body = blobPts(730, 560 + by, { a: 270, b: 175, nTop: 2.1, nBot: 2.0, egg: 0.06, asym: 0.05, rot: rad(-14), noise: 0.01, seed: 7 });
  blob(p, body, col, light, 270, ow);
  p.clip(body, () => {
    p.ell(790, 690 + by, 230, 110, belly, 0, 0, 360, rad(-14));
    for (const [x, y] of [[600, 450], [700, 420], [800, 410], [540, 520]]) p.ell(x, y + by, 34, 20, dark, 0);
  });
  // neck + head (rotates about the neck root)
  const jaw = rad(38 * roar);
  const lower: P2[] = rot(rot([[1010, 392 + by], [1270, 392 + by], [1262, 430 + by], [1030, 452 + by]], jaw, [1010, 392 + by]), hr, nc);
  p.poly(lower, shade(col, 0.85), ow);
  if (roar > 0.05) {
    const mouth = rot(rot([[1020, 392 + by], [1260, 394 + by], [1020, 420 + by]], jaw * 0.6, [1010, 392 + by]), hr, nc);
    p.poly(mouth, "#8a2a36", 0);
  }
  for (let k = 0; k < 7; k++) p.poly(rot(rot([[1040 + k * 32, 392 + by], [1056 + k * 32, 392 + by], [1048 + k * 32, 370 + by]], jaw, [1010, 392 + by]), hr, nc), "#ffffff", 4);
  const skull: P2[] = rot([...curve([960, 330 + by], [1100, 255 + by], [1300, 290 + by]), [1335, 330 + by], [1320, 392 + by], [1010, 398 + by], [960, 380 + by]], hr, nc);
  blob(p, skull, col, light, 190, ow);
  for (let k = 0; k < 8; k++) p.poly(rot([[1035 + k * 34, 396 + by], [1053 + k * 34, 396 + by], [1044 + k * 34, 420 + by]], hr, nc), "#ffffff", 4);
  const [ex, ey] = rot([[1100, 322 + by]], hr, nc)[0];
  eye(p, ex, ey, 26, expr, look, col);
  const [bx, byy] = rot([[1100, 286 + by]], hr, nc)[0];
  if (expr === "neutral" || expr === "shock") p.stroke([[bx - 40, byy + (expr === "shock" ? -6 : 4)], [bx + 36, byy - 6]], 12);
  const [nx, ny] = rot([[1300, 318 + by]], hr, nc)[0];
  p.dot(nx, ny, 9);
  if (expr === "happy" || expr === "smug") { const sm = rot(curve([1140, 372 + by], [1200, 388 + by], [1250, 368 + by]), hr, nc); p.stroke(sm, 9); }
  // tiny arm
  const a: P2 = [945, 560 + by], up = arms * Math.sin(phase * Math.PI * 4);
  p.line([a, [995, 600 + by - 70 * arms - 20 * up], [1030, 585 + by - 110 * arms - 30 * up]], col, 26);
  leg([770, 660 + by], st, col);
};

/** long-neck sauropod, side view facing right, 1500 x 1000 (it is meant to be scaled up a lot) */
export const sauropod = (p: Pen, o: { phase?: number; neck?: number; expr?: DinoExpr; col?: string; light?: number } = {}) => {
  const { phase = 0, neck = 0, expr = "neutral", col = "#8f9fd8", light = DEF_LIGHT } = o, ow = 12, dark = shade(col, 0.72);
  const sw = Math.sin(phase * Math.PI * 2) * 18;
  for (const [x, s, c] of [[470, -1, dark], [820, 1, dark], [520, 1, col], [870, -1, col]] as [number, number, string][]) {
    p.poly([[x - 45, 640], [x + 45, 640], [x + 50 + s * sw, 975], [x - 50 + s * sw, 975]], c, ow);
  }
  p.poly([...curve([420, 560], [200, 600], [20, 760]), ...curve([30, 790], [240, 700], [430, 720])], col, ow);
  const tip: P2 = [1290 + 40 * neck, 140 - 30 * neck];
  p.poly([...curve([820, 470], [1050, 300], [tip[0] - 30, tip[1] + 10]), ...curve([tip[0] + 10, tip[1] + 60], [1100, 400], [930, 640])], col, ow);
  const body = blobPts(660, 600, { a: 300, b: 170, nTop: 2.2, nBot: 2, egg: 0.04, asym: 0, rot: 0, noise: 0.01, seed: 2 });
  blob(p, body, col, light, 300, ow);
  p.clip(body, () => p.ell(680, 740, 260, 90, mul(col, [1.15, 1.12, 1.05]), 0));
  p.ell(tip[0] + 40, tip[1] + 20, 80, 52, col, ow, 0, 360, rad(-10));
  eye(p, tip[0] + 50, tip[1] + 2, 16, expr, 0, col);
  p.stroke(curve([tip[0] + 70, tip[1] + 44], [tip[0] + 95, tip[1] + 50], [tip[0] + 115, tip[1] + 38]), 7);
};

/** shrew-sized early mammal, side view facing right, 600 x 1000 (soles at 975); shake = tremble 0..1 */
export const shrew = (p: Pen, o: { shake?: number; t?: number; expr?: DinoExpr; light?: number } = {}) => {
  const { shake = 0, t = 0, expr = "scared", light = DEF_LIGHT } = o, ow = 10, col = "#9a7352";
  const dx = shake * 6 * Math.sin(t * 90);
  p.stroke(curve([150 + dx, 880], [60, 900], [10, 960]), 14 + ow, INK); p.stroke(curve([150 + dx, 880], [60, 900], [10, 960]), 14, "#e2a7a0");
  for (const x of [220, 360]) p.ell(x + dx, 955, 34, 20, "#e2a7a0", 8);
  const body = blobPts(290 + dx, 860, { a: 165, b: 100, nTop: 2.2, nBot: 2, egg: 0.06, asym: 0, rot: 0, noise: 0.02, seed: 4 });
  blob(p, body, col, light, 160, ow);
  p.clip(body, () => p.ell(320 + dx, 930, 140, 50, "#d9bfa0", 0));
  p.poly([[400 + dx, 790], [585 + dx, 845], [590 + dx, 862], [410 + dx, 905]], col, ow);
  p.dot(588 + dx, 852, 12, "#e2a7a0");
  p.ell(390 + dx, 770, 40, 46, "#c98e86", ow);
  eye(p, 470 + dx, 818, 26, expr, 0, col);
  for (const s of [-1, 1]) p.stroke([[560 + dx, 860], [610 + dx, 860 + s * 22]], 4);
};

/** the 1982 "smart dinosaur" idea (our own drawing): upright, big eyes, three fingers, no tail. 600 x 1000 */
export const dinosauroid = (p: Pen, o: { wave?: number; blink?: number; light?: number; stone?: boolean } = {}) => {
  const { wave = 0, blink = 0, light = DEF_LIGHT, stone = false } = o, ow = 12;
  const col = stone ? "#cfc8bd" : "#7fbf6a", dark = shade(col, 0.75);
  for (const s of [-1, 1]) {
    p.line([[300 + s * 45, 640], [300 + s * 55, 940]], dark, 46);
    p.ell(300 + s * 70, 958, 62, 22, dark, 10);
  }
  const torso = blobPts(300, 520, { a: 110, b: 170, nTop: 2.1, nBot: 2.1, egg: -0.05, asym: 0, rot: 0, noise: 0.01, seed: 3 });
  blob(p, torso, col, light, 160, ow);
  p.clip(torso, () => p.ell(300, 560, 60, 120, mul(col, [1.12, 1.1, 1.05]), 0));
  const hand = (x: number, y: number, a: number) => { for (const k of [-1, 0, 1]) p.line([[x, y], [x + 34 * Math.cos(a + k * 0.45), y + 34 * Math.sin(a + k * 0.45)]], col, 12); };
  p.line([[200, 400], [170, 540], [180, 650]], col, 34); hand(180, 655, rad(95));
  const up = wave > 0;
  if (up) { const w = Math.sin(wave * Math.PI * 4) * 0.35; p.line([[400, 400], [470, 330], [480 + 40 * w, 220]], col, 34); hand(482 + 40 * w, 215, rad(-90 + 20 * w)); }
  else { p.line([[400, 400], [430, 540], [420, 650]], col, 34); hand(420, 655, rad(85)); }
  p.line([[300, 350], [300, 300]], col, 50);
  const head = blobPts(300, 200, { a: 125, b: 140, nTop: 2.4, nBot: 1.9, egg: 0.1, asym: 0, rot: 0, noise: 0.01, seed: 5 });
  blob(p, head, col, light, 130, ow);
  for (const s of [-1, 1]) {
    p.ell(300 + s * 55, 205, 46, 56, stone ? "#e8e2d8" : "#ffd84a", 9);
    if (!stone) p.ell(300 + s * 55, 207, 8, 40, INK, 0);
    if (blink > 0) p.ell(300 + s * 55, 205 - 56 * (1 - blink), 48, 58 * blink, col, 9, 180, 360);
  }
  p.stroke(curve([265, 300], [300, 312], [335, 300]), 7);
};

/** prehistoric fern clump, 600 x 1000, soles at 975 */
export const fern = (p: Pen, o: { sway?: number; col?: string } = {}) => {
  const { sway = 0, col = "#4f9a4a" } = o;
  for (let k = 0; k < 7; k++) {
    const a = rad(-160 + k * 23 + sway * 6), L = 430 + (k % 2) * 90, base: P2 = [300, 975];
    const tip: P2 = [300 + L * Math.cos(a), 975 + L * Math.sin(a) * 0.95], mid: P2 = [300 + L * 0.55 * Math.cos(a - 0.15), 975 + L * 0.65 * Math.sin(a - 0.15)];
    const spine = curve(base, mid, tip, 14);
    const c = k % 2 ? col : shade(col, 0.82);
    for (let i = 2; i < spine.length; i++) {
      const [x, y] = spine[i], l = 70 * (1 - i / spine.length) + 16;
      for (const s of [-1, 1]) p.ell(x + s * l * 0.5 * Math.sin(a), y - s * l * 0.5 * Math.cos(a) * -1, l * 0.55, 14, c, 6, 0, 360, a + s * 1.1);
    }
    p.stroke(spine, 9, shade(col, 0.6));
  }
};

// ---------------- effect cards ----------------
/** gold crown, 500 x 400 */
export const fxCrown = (p: Pen) => {
  p.poly([[60, 330], [40, 110], [150, 210], [250, 60], [350, 210], [460, 110], [440, 330]], "#f4c22b", 16);
  p.poly([[60, 300], [440, 300], [440, 350], [60, 350]], "#e0a81c", 14);
  for (const [x, y, c] of [[250, 210, "#e2453c"], [140, 270, "#3f8fe0"], [360, 270, "#3fb45a"]] as [number, number, string][]) p.ell(x, y, 26, 26, c, 10);
  for (const [x, y] of [[40, 110], [250, 60], [460, 110]]) p.ell(x, y, 20, 20, "#fff3b0", 8);
};
/** a draped white sheet over a figure, 600 x 1000 (soles at 975); lift 0..1 pulls it up and away */
export const fxSheet = (p: Pen, lift = 0) => {
  const dy = -lift * 700, dx = lift * 320;
  p.poly([...curve([120 + dx, 975 + dy], [170 + dx, 400 + dy], [300 + dx, 60 + dy]), ...curve([300 + dx, 60 + dy], [430 + dx, 400 + dy], [480 + dx, 975 + dy]),
    [420 + dx, 950 + dy], [360 + dx, 980 + dy], [300 + dx, 950 + dy], [240 + dx, 980 + dy], [180 + dx, 950 + dy]], "#f4f1ea", 12);
  for (const x of [230, 300, 370]) p.stroke(curve([x + dx, 300 + dy], [x + dx + 10, 600 + dy], [x + dx - 10, 930 + dy]), 6, "#d9d3c6");
};
