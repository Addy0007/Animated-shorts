// Emu War critters + effect cards, drawn with the same Pen as the people (toon.ts): plum ink, thick-thin outline
// weighted away from the light, flat fills with a soft crescent, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 (soles at y = 975), so critters share the people's card geometry (cast.ts BODY) and scale.
import { Pen, INK, blobPts, thickAngle, mul, shade, mix, Blob } from "./people";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const DEF_LIGHT = rad(-120);
const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** quadratic curve a -> (through near k) -> b as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 14): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return out;
};
/** closed outline of a stroke of varying width along a polyline */
const ribbon = (pts: P2[], w0: number, w1: number): P2[] => {
  const L: P2[] = [], R: P2[] = [];
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([q[0] + nx * w, q[1] + ny * w]); R.push([q[0] - nx * w, q[1] - ny * w]);
  });
  return [...L, ...R.reverse()];
};
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- emu ----------------
export const FEATHER = "#5f4c3d", FEATHER_L = "#7c6754", NECK = "#8ea3c0", HEADF = "#3d322b", BEAK = "#3a3430", LEG = "#7f8189", IRIS = "#d9772e";
export type EmuPose = "walk" | "run" | "peck" | "stand" | "look";
export type EmuOpts = {
  pose?: EmuPose; phase?: number; lid?: number; light?: number; seed?: number;
  /** peck: 0 head up .. 1 beak in the wheat */ peck?: number;
  /** chewing (beak opens on the odd frames of the chew) */ chew?: number;
  /** army slouch hat on the head (the final shot) */ hat?: boolean;
  /** eye: deadpan lid (default), wide (alert), smug (half lid + brow) */ eye?: "lid" | "wide" | "smug";
};

/** body blob: shaggy egg, tail end lower (left), chest end higher (right) */
const emuBody = (cx: number, cy: number, seed: number, tilt: number): Blob => ({ a: 170, b: 112, nTop: 2.1, nBot: 1.75, egg: 0.06, asym: -0.05, rot: rad(-6 + tilt), noise: 0.012, seed });

/** feather fringe: a scalloped skirt under the body outline (drawn first, the body covers its top) */
const fringe = (p: Pen, pts: P2[], cy: number, col: string, ow: number, seed: number) => {
  const low = pts.filter(([, y]) => y > cy + 30);
  if (low.length < 4) return;
  const sk: P2[] = [];
  low.forEach(([x, y], i) => { sk.push([x, y - 6]); if (i % 3 === 1) sk.push([x - 6, y + 22 + 16 * rnd(seed, i)]); });
  p.poly([...sk, [low[low.length - 1][0], cy], [low[0][0], cy]], col, ow * 0.8);
};

/** legs: thigh hidden in the feathers, then shank down to the backward "knee" (the ankle), tarsus to the foot, 3 toes */
const emuLeg = (p: Pen, hip: P2, foot: P2, lift: number, col: string, ow: number) => {
  const d = Math.hypot(foot[0] - hip[0], foot[1] - hip[1]), l1 = 175, l2 = 175;
  const dd = clamp(d, 20, l1 + l2 - 1), A = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1));
  const base = Math.atan2(foot[1] - hip[1], foot[0] - hip[0]);
  const ank: P2 = [hip[0] + l1 * Math.cos(base + A), hip[1] + l1 * Math.sin(base + A)]; // bends backward (screen left)
  const w = 15;
  p.stroke([hip, ank, foot], w + ow * 1.4, INK);
  p.stroke([hip, ank, foot], w, col);
  p.dot(ank[0], ank[1], w * 0.62, col);
  // toes: three forward, curled up a little in the air
  const c = Math.cos(rad(-lift * 40)), s = Math.sin(rad(-lift * 40));
  for (const [tx, ty] of [[46, 4], [38, -6], [-16, 0]] as P2[]) {
    const e: P2 = [foot[0] + tx * c - ty * s, foot[1] + tx * s + ty * c];
    p.stroke([foot, e], 9 + ow * 1.2, INK); p.stroke([foot, e], 9, col);
  }
};

/** emu head (side): dark feathered cap, round eye with a deadpan lid, short beak; returns the head centre */
const emuHeadSide = (p: Pen, hc: P2, opts: EmuOpts, ow: number, thick: number, light: number, ang = 0) => {
  const { lid = 0, eye = "lid", chew = 0 } = opts;
  const g = p.g; g.save(); g.translate(hc[0], hc[1]); g.scale(1.5, 1.5); g.translate(-hc[0], -hc[1]); ow /= 1.5;
  const r = 38, hp = blobPts(hc[0], hc[1], { a: r * 1.08, b: r * 0.9, nTop: 2.0, nBot: 2.2, egg: 0, asym: 0.1, rot: ang, noise: 0.01, seed: 31 });
  // beak (behind the head outline): upper + lower mandible, opens when chewing
  const bx = Math.cos(ang), by = Math.sin(ang), tip: P2 = [hc[0] + bx * 86 - by * 4, hc[1] + by * 86 + bx * 4];
  const open = chew > 0.5 ? 9 : 0;
  p.poly([[hc[0] + bx * 26 - by * 12, hc[1] + by * 26 + bx * -12 + 0], tip, [hc[0] + bx * 30 + by * 6, hc[1] + by * 30 - bx * -6 + 2]], BEAK, ow * 0.8);
  if (open) p.poly([[hc[0] + bx * 30 + by * 4, hc[1] + by * 30 + 8], [tip[0] - bx * 8, tip[1] + open + 6], [hc[0] + bx * 28 + by * 16, hc[1] + by * 28 + 16]], shade(BEAK, 1.2), ow * 0.7);
  p.shadedFill(hp, HEADF, mul(HEADF, [0.7, 0.7, 0.78]), light, r);
  p.inkRing(hp, ow, thick);
  // a few loose head feathers on the crown
  for (let i = 0; i < 3; i++) p.stroke([[hc[0] - 14 + i * 12, hc[1] - r * 0.82], [hc[0] - 22 + i * 13, hc[1] - r * 1.15 - 4 * (i % 2)]], 3.5, INK);
  // eye
  const ex = hc[0] + bx * 12 - by * -6, ey = hc[1] + by * 12 - 6;
  if (eye === "wide") { p.ell(ex, ey, 12, 12, IRIS, 3); p.dot(ex + 3, ey, 5.5); }
  else {
    p.ell(ex, ey, 11, 10, IRIS, 3); p.dot(ex + 3, ey + 2, 5);
    const l = Math.max(lid, eye === "smug" ? 0.62 : 0.45); // deadpan: the lid covers the top half
    p.clip(blobPts(ex, ey, { a: 11, b: 10, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }, 24), () => p.poly([[ex - 14, ey - 14], [ex + 14, ey - 14], [ex + 14, ey - 14 + 26 * l], [ex - 14, ey - 14 + 26 * l]], HEADF, 0));
    p.stroke([[ex - 12, ey - 10 + 22 * l], [ex + 12, ey - 10 + 22 * l]], 3.6);
    if (eye === "smug") p.stroke([[ex - 12, ey - 20], [ex + 12, ey - 15]], 4);
  }
  g.restore();
};

/** an army slouch hat sitting on an emu head (hc, radius ~38) */
const emuHat = (p: Pen, hc: P2, ow: number, light: number, k = 1.5) => {
  const g = p.g; g.save(); g.translate(hc[0], hc[1]); g.scale(k, k); g.translate(-hc[0], -hc[1]); ow /= k;
  const col = "#9c8a5c", yb = hc[1] - 26;
  p.ell(hc[0] + 4, yb, 66, 10, shade(col, 0.82), ow);
  const crown: P2[] = [[hc[0] - 30, yb + 2], [hc[0] - 24, yb - 38], [hc[0], yb - 32], [hc[0] + 24, yb - 38], [hc[0] + 32, yb + 2]];
  p.shadedFill(crown, col, mul(col, [0.62, 0.62, 0.7]), light, 32, 0.4);
  p.clip(crown, () => p.band([[hc[0] - 40, yb - 8], [hc[0] + 40, yb - 8]], "#c9b98a", 11, 1));
  p.poly(crown, null, ow);
  p.ell(hc[0] + 4, yb, 66, 10, shade(col, 0.9), ow, 0, 180);
  // pinned-up side brim (toward the tail = screen left)
  const flap: P2[] = [[hc[0] - 22, yb + 2], [hc[0] - 64, yb + 1], [hc[0] - 52, yb - 40], [hc[0] - 28, yb - 30]];
  p.poly(flap, shade(col, 0.95), ow);
  p.ell(hc[0] - 44, yb - 18, 5, 4, "#e0b84a", 1.4);
  g.restore();
};

/** emu side view facing screen right (mirror the card for left) */
export const emuSide = (p: Pen, o: EmuOpts) => {
  const { pose = "stand", phase = 0, light = DEF_LIGHT, seed = 1, peck = 0, hat = false } = o;
  const thick = thickAngle(light), ow = 9, two = Math.PI * 2;
  const run = pose === "run", walk = pose === "walk";
  // ---- gait: feet planted on the ground line, cycloid swing (same footfall phases as the soldiers: 0 and 0.5) ----
  const S = run ? 300 : walk ? 150 : 0, liftH = run ? 120 : 45, sole = 968;
  const foot = (ph: number): { x: number; h: number; lift: number } => {
    if (!S) return { x: ph ? -26 : 30, h: 0, lift: 0 };
    const c = (((phase + ph) % 1) + 1) % 1;
    if (c < (run ? 0.35 : 0.5)) { const s = c / (run ? 0.35 : 0.5); return { x: S / 2 - S * s, h: 0, lift: 0 }; }
    const s = (c - (run ? 0.35 : 0.5)) / (run ? 0.65 : 0.5);
    return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(two * s), h: liftH * Math.sin(Math.PI * s), lift: Math.sin(Math.PI * s) };
  };
  const fN = foot(0), fF = foot(0.5);
  const bob = run ? 26 * Math.abs(Math.sin(two * phase)) : walk ? 10 * Math.cos(2 * two * phase) : 0;
  const tilt = run ? 12 : peck > 0 ? 4 * peck : pose === "look" ? -6 : 0;
  const bcx = 285, bcy = 560 - bob + (peck > 0 ? 18 * peck : 0) - (pose === "look" ? 22 : 0);
  const hip: P2 = [bcx + 28, bcy + 70];
  const B = emuBody(bcx, bcy, seed, tilt), bp = blobPts(bcx, bcy, B);
  // ---- far leg, then body, then near leg ----
  emuLeg(p, [hip[0] - 14, hip[1]], [300 + fF.x, sole - fF.h], fF.lift, shade(LEG, 0.78), ow);
  // ---- neck: base at the chest, head placed by pose ----
  const nb: P2 = [bcx + 128, bcy - 40];
  let hc: P2, hang = 0;
  if (pose === "peck" || peck > 0) {
    const up: P2 = [bcx + 190, bcy - 330], down: P2 = [bcx + 190, sole - 70];
    hc = lerp(up, down, peck); hang = rad(20 + 55 * peck);
  } else if (run) { hc = [bcx + 250, bcy - 250]; hang = rad(14); }
  else if (pose === "look") { hc = [bcx + 168, bcy - 350 + 6 * Math.sin(phase * two)]; hang = rad(-4); }
  else { hc = [bcx + 205, bcy - 340 + (walk ? 10 * Math.sin(two * phase * 2) : 0)]; hang = rad(6); }
  const nk: P2 = [(nb[0] + hc[0]) / 2 + (peck > 0.3 ? 40 : -14), (nb[1] + hc[1]) / 2 - (peck > 0.3 ? 40 * peck : 0)];
  const neckPts = curve(nb, nk, [hc[0] - 6, hc[1] + 10]);
  const neck = ribbon(neckPts, 74, 30);
  p.poly(neck, NECK, 0);
  // lower neck feathered, upper neck blue skin: clip the darker feathers to the lower 45 %
  p.clip(neck, () => {
    p.poly(ribbon(neckPts.slice(0, 7), 80, 46), FEATHER, 0);
    for (let i = 2; i < 9; i++) { const [x, y] = neckPts[i]; p.stroke([[x - 10, y], [x - 20, y + 10]], 3, shade(FEATHER, 0.75)); }
  });
  p.inkRing(neck, ow * 0.9, thick, 0.3);
  // ---- body ----
  fringe(p, bp, bcy, shade(FEATHER, 0.85), ow, seed);
  p.shadedFill(bp, FEATHER, mul(FEATHER, [0.66, 0.66, 0.76]), light, B.a, 0.4);
  p.clip(bp, () => {
    for (let i = 0; i < 26; i++) {
      const x = bcx - 150 + 300 * rnd(seed, 40 + i), y = bcy - 80 + 160 * rnd(seed, 70 + i);
      p.stroke([[x, y], [x - 26, y + 14]], 4, i % 3 ? FEATHER_L : shade(FEATHER, 0.78));
    }
  });
  p.inkRing(bp, ow, thick);
  // near leg over the body skirt
  emuLeg(p, hip, [300 + fN.x, sole - fN.h], fN.lift, LEG, ow);
  // ---- head ----
  emuHeadSide(p, hc, o, ow, thick, light, hang);
  if (hat) emuHat(p, hc, ow * 0.9, light);
};

/** emu facing the camera: body, straight neck, round head with both deadpan eyes and the beak pointing at us */
export const emuFront = (p: Pen, o: EmuOpts & { tiltHead?: number }) => {
  const { light = DEF_LIGHT, seed = 1, lid = 0, eye = "lid", chew = 0, hat = false, tiltHead = 0, phase = 0 } = o;
  const thick = thickAngle(light), ow = 9;
  const bcx = 300, bcy = 575;
  const B: Blob = { a: 150, b: 120, nTop: 2.2, nBot: 1.8, egg: 0.02, asym: 0, rot: 0, noise: 0.012, seed };
  const bp = blobPts(bcx, bcy, B);
  for (const s of [-1, 1]) { // legs straight down, toes splayed
    const h: P2 = [bcx + s * 42, bcy + 80], f: P2 = [bcx + s * 54, 968];
    p.stroke([h, [bcx + s * 50, 820], f], 15 + ow * 1.4, INK); p.stroke([h, [bcx + s * 50, 820], f], 15, LEG);
    for (const tx of [-26, 0, 26]) { const e: P2 = [f[0] + tx, 975]; p.stroke([f, e], 9 + ow * 1.2, INK); p.stroke([f, e], 9, LEG); }
  }
  const hc: P2 = [bcx + 6 * Math.sin(phase * 6.28), 240];
  const nb: P2 = [bcx, bcy - 60];
  const neck = ribbon(curve(nb, [bcx - 8, (nb[1] + hc[1]) / 2], [hc[0], hc[1] + 20]), 84, 40);
  p.poly(neck, NECK, 0);
  p.clip(neck, () => p.poly(ribbon(curve(nb, [bcx - 8, nb[1] - 90], [bcx - 4, nb[1] - 170]), 92, 60), FEATHER, 0));
  p.inkRing(neck, ow * 0.9, thick, 0.3);
  fringe(p, bp, bcy, shade(FEATHER, 0.85), ow, seed);
  p.shadedFill(bp, FEATHER, mul(FEATHER, [0.66, 0.66, 0.76]), light, B.a, 0.4);
  p.clip(bp, () => {
    for (let i = 0; i < 24; i++) {
      const x = bcx - 130 + 260 * rnd(seed, 40 + i), y = bcy - 70 + 150 * rnd(seed, 70 + i);
      p.stroke([[x, y], [x + (x < bcx ? -18 : 18), y + 16]], 4, i % 3 ? FEATHER_L : shade(FEATHER, 0.78));
    }
  });
  p.inkRing(bp, ow, thick);
  // head (rotated by tiltHead degrees): dark feathered crown, blue-grey bare face, big orange eyes, broad flat beak
  const g = p.g; g.save(); g.translate(hc[0], hc[1]); g.rotate(rad(tiltHead)); g.scale(1.45, 1.45); g.translate(-hc[0], -hc[1]);
  const r = 44, hp = blobPts(hc[0], hc[1], { a: r, b: r * 0.94, nTop: 1.9, nBot: 2.3, egg: -0.08, asym: 0, rot: 0, noise: 0.01, seed: 33 });
  p.shadedFill(hp, NECK, mul(NECK, [0.78, 0.8, 0.86]), light, r);
  // feathered cap over the crown and down the back of the head
  p.clip(hp, () => { p.ell(hc[0], hc[1] - r * 0.75, r * 1.2, r * 0.62, HEADF, 0); for (let i = 0; i < 7; i++) p.stroke([[hc[0] - 34 + i * 11, hc[1] - r * 0.2], [hc[0] - 38 + i * 12, hc[1] - r * 0.02]], 5, HEADF); });
  p.inkRing(hp, ow, thick);
  for (let i = 0; i < 4; i++) p.stroke([[hc[0] - 15 + i * 10, hc[1] - r * 0.85], [hc[0] - 20 + i * 12, hc[1] - r * 1.22 - 5 * (i % 2)]], 3.5, INK);
  for (const s of [-1, 1]) {
    const ex = hc[0] + s * 21, ey = hc[1] - 4;
    if (eye === "wide") { p.ell(ex, ey, 13, 13, IRIS, 3); p.dot(ex, ey + 1, 5.5); continue; }
    p.ell(ex, ey, 12.5, 12, IRIS, 3); p.dot(ex, ey + 2, 5.2);
    const l = Math.max(lid, eye === "smug" ? 0.62 : 0.45);
    p.clip(blobPts(ex, ey, { a: 12.5, b: 12, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }, 24), () => p.poly([[ex - 15, ey - 15], [ex + 15, ey - 15], [ex + 15, ey - 15 + 28 * l], [ex - 15, ey - 15 + 28 * l]], shade(NECK, 0.72), 0));
    p.stroke([[ex - 13, ey - 11 + 24 * l], [ex + 13, ey - 11 + 24 * l]], 3.6);
  }
  // broad flat beak pointing at the lens: upper mandible (with nostrils), lower one drops on chew frames
  const open = chew > 0.5 ? 9 : 0, BK = "#8a7d72";
  // flat bird beak seen from the front: a wide rounded wedge tapering to a hooked tip, nostril slits near the base
  const bx = hc[0], by = hc[1] + 8;
  if (open) p.poly([[bx - 18, by + 12], [bx + 18, by + 12], [bx + 6, by + 30 + open], [bx - 6, by + 30 + open]], "#5a1e28", ow * 0.6);
  p.poly([[bx - 22, by + 4], [bx - 12, by - 2], [bx + 12, by - 2], [bx + 22, by + 4], [bx + 10, by + 24], [bx, by + 30], [bx - 10, by + 24]], BK, ow * 0.7);
  p.stroke([[bx - 9, by + 6], [bx - 5, by + 9]], 3); p.stroke([[bx + 9, by + 6], [bx + 5, by + 9]], 3);
  // a wheat stalk sticking out of the beak (hook + finale gag)
  if (o.chew !== undefined) {
    // a wheat stalk held in the beak corner, its ear (with awns) drooping out to the side
    const sx = hc[0] + 10, sy = hc[1] + 22 + open / 2, ex = sx + 62, ey = sy + 12;
    p.stroke([[sx, sy], [ex, ey]], 4 + ow, INK); p.stroke([[sx, sy], [ex, ey]], 4, "#d9b04a");
    for (let i = 0; i < 6; i++) p.stroke([[ex + i * 7, ey + i * 2.2 - 4], [ex + i * 7 + 10, ey + i * 2.2 - 20]], 1.8, "#a8782c");
    for (let i = 0; i < 5; i++) { p.ell(ex + 4 + i * 8, ey + i * 2.2 - 3, 6, 4.2, "#f0c85a", 2.2, 0, 360, 20); p.ell(ex + 8 + i * 8, ey + i * 2.2 + 3, 6, 4.2, "#e6b448", 2.2, 0, 360, 20); }
  }
  if (hat) emuHat(p, hc, ow * 0.9, light, 1);
  g.restore();
};

// ---------------- rabbit + pigeon (small cards, drawn big in the 600 x 1000 design and scaled down by cast.ts) ----------------
export const rabbit = (p: Pen, phase: number, light = DEF_LIGHT) => {
  const thick = thickAngle(light), ow = 12, hop = Math.max(0, Math.sin(phase * Math.PI * 2));
  const y0 = 975 - hop * 160, stretch = 1 + 0.25 * hop;
  const col = "#9a8a7a";
  const body = blobPts(300, y0 - 120, { a: 150 * stretch, b: 105 / stretch, nTop: 2.1, nBot: 2.0, egg: 0, asym: 0.08, rot: rad(-12 * hop), noise: 0.01, seed: 5 });
  // hind foot + front paw
  p.poly([[200, y0 - 30], [150 - 60 * hop, y0 + 4], [235, y0 + 4]], shade(col, 0.85), ow);
  p.ell(400 + 40 * hop, y0 - 10, 24, 14, shade(col, 0.9), ow);
  p.shadedFill(body, col, mul(col, [0.7, 0.7, 0.8]), light, 150);
  p.inkRing(body, ow, thick);
  p.ell(150, y0 - 160 - 10 * hop, 30, 30, "#f6f2ea", ow); // cotton tail
  const hc: P2 = [430, y0 - 230];
  for (const [dx, a] of [[-26, -26], [8, -10]] as const) p.ell(hc[0] + dx, hc[1] - 110, 26, 90, dx < 0 ? shade(col, 0.85) : col, ow, 0, 360, a);
  const hp = blobPts(hc[0], hc[1], { a: 78, b: 66, nTop: 2, nBot: 2.2, egg: -0.05, asym: 0.12, rot: 0, noise: 0.01, seed: 9 });
  p.shadedFill(hp, col, mul(col, [0.7, 0.7, 0.8]), light, 78);
  p.inkRing(hp, ow, thick);
  p.ell(hc[0] + 34, hc[1] - 12, 9, 12, INK, 0);
  p.ell(hc[0] + 72, hc[1] + 12, 9, 7, "#d77a86", 3);
};

export const pigeon = (p: Pen, phase: number, light = DEF_LIGHT) => {
  const thick = thickAngle(light), ow = 12, step = Math.sin(phase * Math.PI * 2);
  const col = "#8f97a6";
  for (const s of [-1, 1]) {
    const fx = 300 + s * 30 + (s * step * 30), up = Math.max(0, s * step) * 30;
    p.stroke([[300 + s * 14, 860], [fx, 965 - up]], 14 + ow, INK); p.stroke([[300 + s * 14, 860], [fx, 965 - up]], 14, "#d86a5a");
  }
  const body = blobPts(290, 740, { a: 180, b: 120, nTop: 2.0, nBot: 1.9, egg: 0.08, asym: 0.08, rot: rad(-14), noise: 0.01, seed: 3 });
  p.poly([[130, 700], [20, 650], [40, 760]], shade(col, 0.7), ow); // tail
  p.shadedFill(body, col, mul(col, [0.7, 0.7, 0.8]), light, 180);
  p.inkRing(body, ow, thick);
  p.clip(body, () => { p.ell(250, 760, 120, 60, shade(col, 0.85), 0); p.stroke([[170, 760], [330, 760]], 8, "#5d6574"); });
  const hc: P2 = [455, 545];
  const neck = blobPts(410, 640, { a: 75, b: 95, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: rad(20), noise: 0, seed: 4 });
  p.poly(neck, "#6f8f86", ow);
  const hp = blobPts(hc[0], hc[1], { a: 64, b: 58, nTop: 2, nBot: 2, egg: 0, asym: 0.1, rot: 0, noise: 0.01, seed: 6 });
  p.shadedFill(hp, col, mul(col, [0.7, 0.7, 0.8]), light, 64);
  p.inkRing(hp, ow, thick);
  p.poly([[500, 540], [560, 560], [500, 568]], "#e9b44a", 6);
  p.ell(478, 526, 12, 12, "#e8732e", 4); p.dot(481, 527, 5);
};

// ---------------- effect cards (unlit, cast.ts Fx) ----------------
/** big green tick in a cream disc ("He agreed") on a 500 x 500 canvas, pop scale k */
export const fxTick = (p: Pen) => {
  p.ell(250, 250, 200, 200, "#fbf3dc", 14);
  p.line([[150, 260], [225, 335], [360, 170]], "#3f9a4c", 46);
};
/** an envelope flying off to the minister */
export const fxLetter = (p: Pen) => {
  p.poly([[40, 60], [460, 60], [460, 300], [40, 300]], "#f6efdc", 12);
  p.stroke([[40, 60], [250, 200], [460, 60]], 10);
  p.ell(250, 196, 34, 34, "#c0353a", 6);
};
/** notebook page full of tally marks (the major's count), 600 x 760 */
export const fxTally = (p: Pen, n: number) => {
  p.poly([[20, 20], [580, 20], [580, 740], [20, 740]], "#f6efd6", 14);
  for (let i = 0; i < 9; i++) p.stroke([[50, 90 + i * 74], [550, 90 + i * 74]], 3, "#a9b4cc");
  p.stroke([[110, 20], [110, 740]], 3, "#d98a8a");
  let k = 0;
  for (let row = 0; row < 8 && k < n; row++) for (let gi = 0; gi < 4 && k < n; gi++) {
    const x0 = 140 + gi * 104, y0 = 80 + row * 74;
    for (let j = 0; j < 4 && k < n; j++, k++) p.stroke([[x0 + j * 18, y0], [x0 + j * 18 + 4, y0 + 56]], 7, "#2a2f5a");
    if (k < n) { p.stroke([[x0 - 10, y0 + 44], [x0 + 72, y0 + 10]], 7, "#2a2f5a"); k++; }
  }
};
/** dust cloud puff (soft card): u = age 0..1 */
export const fxDust = (p: Pen, u: number, col = "#d9b98a") => {
  const g = p.g, a = (1 - u) ** 1.3;
  for (const [x, y, r] of [[150, 210, 90], [250, 170, 110], [350, 215, 85], [220, 240, 70], [300, 250, 70]] as const) {
    const rr = r * (0.6 + 0.6 * u);
    const gr = g.createRadialGradient(x, y - 40 * u, 0, x, y - 40 * u, rr);
    gr.addColorStop(0, `rgba(${parseInt(col.slice(1, 3), 16)},${parseInt(col.slice(3, 5), 16)},${parseInt(col.slice(5, 7), 16)},${0.85 * a})`);
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y - 40 * u, rr, 0, 7); g.fill();
  }
};
/** dirt kicked up by a missed shot: brown burst + clods, 300 x 300, age u */
export const fxDirt = (p: Pen, u: number) => {
  // a spray of clods thrown up and out (ballistic), over a dust plume that grows and fades
  // ground is at y ~ 250 of the 300 card: a spurt of dirt shoots up from it, then a dust plume hangs and fades
  const base = 250;
  p.g.save(); p.g.translate(-45, -10 - 40 * u); p.g.scale(1.3, 1.3); fxDust(p, Math.min(1, 0.25 + u * 0.9), "#d8ab7a"); p.g.restore();
  if (u < 0.3) for (let i = 0; i < 5; i++) {               // spray streaks right at the hit
    const a = (i - 2) * 0.3 + 0.1 * Math.sin(i * 7.3), l = (50 + 80 * (u / 0.3)) * (0.7 + 0.3 * Math.sin(i * 3.1) ** 2);
    p.stroke([[150 + Math.sin(a) * l * 0.3, base - Math.cos(a) * l * 0.3], [150 + Math.sin(a) * l, base - Math.cos(a) * l]], 4, "#9a6440");
  }
  if (u > 0.7) return;
  for (let i = 0; i < 9; i++) {
    const h1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, h2 = (Math.sin(i * 78.233) * 12543.123) % 1;
    const vx = (Math.abs(h1) - 0.5) * 200, vy = 260 + 160 * Math.abs(h2), tt = u * 1.1;
    const x = 150 + vx * tt, y = Math.min(base, base - vy * tt + 420 * tt * tt);
    p.ell(x, y, 6 + (i % 3) * 2, 5 + (i % 2) * 2, i % 2 ? "#6e4530" : "#8a5a3a", 2.5);
  }
};
/** speed lines behind a runner (unlit), 400 x 200 */
export const fxSpeed = (p: Pen) => { for (let i = 0; i < 5; i++) p.stroke([[20 + 30 * (i % 2), 30 + i * 36], [380, 30 + i * 36]], 9, "#ffffffcc"); };
export { lerp };
