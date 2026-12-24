// Who is where per frame: pure function of shot id + time (+ camera basis for the blink lids and snowfall).
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, SANTA, YOU, MUM, DAD, fxPuff, fxBurst, fxRing } from "../../../src/library/characters/people";
import { fxTag } from "../../../src/library/characters/labels";
import { fxSpeed } from "../../../src/library/characters/animals";
import { fxFlake } from "../../../src/library/characters/leafy";
import { reindeer, sleigh, fxGift, fxGlow, fxTrail, fxLid, DeerOpts } from "../../../src/library/characters/christmas";
import { Stage, CamInfo, Place, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import {
  V3, TOWN, PLAIN, SPACE, SKY, HOME, GLOBE_R, ONE_NIGHT, SEVEN, MILLION_K, XMAS, HOMES_280, MILLION_H, ZONES, H31,
  K25, BLINK, BLINK_SHUT, H300, KM, X3000, AIR, DEER, METEOR, SANTA as SANTA_T, SQUASH, FLAT, WHO, PRESENTS, LOOK, BEHIND, MUM as MUM_T, DAD as DAD_T,
  sleighX1, dashX,
} from "./story";
import { CHIMNEYS } from "./world";

export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
type Sq = Place & { sx?: number; sy?: number };
type St = { places: Sq[]; fx: Stage["fx"] };

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** move a point away from the camera by d (to layer cards: sleigh in front of Santa) */
const back = (cam: CamX, a: V3, d: number): V3 => [a[0] + cam.fwd.x * d, a[1], a[2] + cam.fwd.z * d];

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: St, cam: CamX, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true, sq?: [number, number]) => {
  const { y = 0, ...fo } = p;
  const pl: Sq = person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale);
  if (sq) { pl.sx = sq[0]; pl.sy = sq[1]; }
  out.places.push(pl);
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], at[1], at[2], scale, 1);
};
const fxAt = (out: St, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft });
/** label tag that pops in at t0 (and out at t1) */
const tag = (out: St, t: number, t0: number, text: string, at: V3, w: number, fill?: string, t1 = 1e9) => {
  const u = (t - t0) / 0.3, o = Math.min(1, (t1 - t) / 0.25); if (u <= 0 || o <= 0) return;
  const s = q(pop(u) * o, 30) * w;
  fxAt(out, `tag|${text}|${fill ?? ""}`, 600, 260, (p) => fxTag(p, text, fill), at, s, s * 260 / 600);
};
const puff = (out: St, t: number, t0: number, at: V3, w: number, i: number, dur = 0.6) => {
  const u = (t - t0) / dur; if (u <= 0 || u >= 1) return;
  const k = q(u, 12); fxAt(out, `puff|${k}`, 400, 400, (p) => fxPuff(p, k), add(at, 0, u * w * 0.3, 0), w * (0.6 + u * 0.6), w * (0.6 + u * 0.6), i, true);
};
const gift = (out: St, i: number, at: V3, w: number) => {
  const bc = ["#3f9a5a", "#d8323a", "#3f7fd5", "#e8a83a", "#9a5ad8"][i % 5], rc = ["#e8c45a", "#f6f3ee", "#e8c45a", "#d8323a", "#f6f3ee"][i % 5];
  fxAt(out, `gift|${i % 5}`, 400, 400, (p) => fxGift(p, bc, rc), at, w, w);
};

export type Team = { heat?: number; soot?: number; eye?: DeerOpts["eye"]; santa?: Expr; sq?: [number, number]; noSanta?: boolean };
/** the sleigh team: sleigh centred at c, Santa in the seat, two pairs of reindeer ahead (+x), all scaled by k */
const team = (out: St, cam: CamX, t: number, c: V3, k = 1, o: Team = {}) => {
  const ph = q((t * 2.2) % 1, 8), heat = q(o.heat ?? 0, 10), soot = q(o.soot ?? 0, 4), eye = o.eye ?? "open";
  fxAt(out, `sleigh|${heat}|${soot}`, 1000, 600, (p) => sleigh(p, { heat, soot }), c, 4 * k, 2.4 * k);
  if (!o.noSanta) {
    who(out, cam, t, 7, SANTA, "santa", back(cam, add(c, -0.2 * k, -0.15 * k, 0), 0.25 * k), { mode: "sit", expr: o.santa ?? "grin" }, k, false, o.sq);
    for (let i = 0; i < 3; i++) gift(out, i, back(cam, add(c, (-1.25 + i * 0.3) * k, (0.85 + (i % 2) * 0.3) * k, 0), 0.5 * k), 0.55 * k);
  }
  for (const [dx, d, nose] of [[6.9, 0.5, false], [6.6, 0, true], [3.9, 0.5, false], [3.6, 0, false]] as [number, number, boolean][]) {
    const p2 = q((ph + (dx > 5 ? 0.25 : 0) + d) % 1, 8);
    const at = back(cam, add(c, dx * k, 0.45 * k, 0), d * k);
    if (heat > 0.05) fxAt(out, "glow", 400, 400, (p) => fxGlow(p), back(cam, at, 0.1), 5 * k * heat, 4 * k * heat, 0, true);
    fxAt(out, `deer|${p2}|${heat}|${soot}|${nose}|${eye}`, 1000, 700, (p) => reindeer(p, { phase: p2, heat, soot, nose, eye }), at, 3 * k, 2.1 * k);
    if (heat > 0.3) { const fp = q((t * 7 + dx) % 1, 6); fxAt(out, `trail|${fp}`, 600, 240, (p) => fxTrail(p, fp), back(cam, add(at, -2.6 * k, 0, 0), -0.05), 5 * k * heat, 2 * k * heat, 0, true); }
  }
};
/** gentle snowfall in front of the camera */
const snow = (out: St, cam: CamX, t: number, n = 26) => {
  for (let i = 0; i < n; i++) {
    const d = 3 + hh(i, 1) * 12, x = (hh(i, 2) - 0.5) * d * 0.8, y = ((hh(i, 3) - t * (0.08 + 0.05 * hh(i, 4))) % 1 + 1) % 1;
    const p = cam.pos.clone().addScaledVector(cam.fwd, d).addScaledVector(cam.right, x + Math.sin(t + i) * 0.2).addScaledVector(cam.up, (y - 0.5) * d * 0.75);
    fxAt(out, "flake", 60, 60, fxFlake, [p.x, p.y, p.z], 0.05 + 0.03 * hh(i, 5) * d * 0.1, 0.05 + 0.03 * hh(i, 5) * d * 0.1, 0, true);
  }
};
const KIDCOL = ["#7fb8e8", "#f08a9a", "#9ad87a", "#f0c04a", "#b89af0", "#f0a060"], HAIR = ["#3a2a22", "#6a4a30", "#2a2a2a", "#c08a40"];
const kidOf = (i: number, hat: boolean): Outfit => ({ ...YOU, build: "kid", jacket: KIDCOL[i % 6], pants: KIDCOL[(i + 2) % 6], hair: HAIR[i % 4], skin: ["#f5c9a0", "#ecd0b6", "#c99067", "#8a5a3a"][i % 4], ...(hat ? { hat: "santa" } : {}) });
const DAD_SANTA: Outfit = { ...DAD, hat: "santa", beard: "#f6f3ee", moustache: "#f6f3ee" };

export const stage = (id: number, t: number, cam: CamX): St => {
  const out: St = { places: [], fx: [] };
  setLightName("day");

  if (id === 1) {
    team(out, cam, t, add(TOWN, sleighX1(t), 10.5, -6), 1, { santa: t > ONE_NIGHT - 0.2 ? "laugh" : "grin" });
    tag(out, t, ONE_NIGHT, "1 NIGHT", add(TOWN, 1, 14.6, -6), 4.5, "#ffe88a");
    snow(out, cam, t);
  } else if (id === 2 || id === 3) {
    // kids pop up row by row; on "Christmas" they all get Santa hats; on "280 million" they vanish into homes
    const gone = HOMES_280 - 0.25;
    for (let i = 0; i < 99; i++) {
      const r = Math.floor(i / 9), c = i % 9, x = (c - 4) * 1.25 * (1 + r * 0.22) + (hh(i, 1) - 0.5) * 0.5, z = -2 - r * 2.4;
      const t0 = SEVEN - 0.3 + r * 0.13 + hh(i, 2) * 0.25, u = (t - t0) / 0.3; if (u <= 0) continue;
      const tg = gone + r * 0.06;
      if (t > tg) { puff(out, t, tg, add(PLAIN, x, 0.8, z), 1.4, i, 0.5); continue; }
      const hat = t > XMAS + 0.05 + c * 0.03;
      const e: Expr = hat ? (i % 2 ? "laugh" : "grin") : (i % 3 ? "grin" : "neutral");
      who(out, cam, t, 300 + i, kidOf(i, hat), `k${i % 24}${hat ? "h" : ""}`, add(PLAIN, x, 0, z), { expr: e, wave: i % 4 === 0 ? q((t * 1.4 + hh(i, 5)) % 1, 10) : undefined }, pop(u));
      if (hat && t < XMAS + 0.6 + c * 0.03) puff(out, t, XMAS + 0.05 + c * 0.03, add(PLAIN, x, 1.6, z), 0.7, i, 0.4);
    }
    tag(out, t, MILLION_K, "700 MILLION\nKIDS", add(PLAIN, 0, 4.4, -8), 4.6, "#ffe88a", gone);
    tag(out, t, 9.6, "≈ 2.5 KIDS\nPER HOME", add(PLAIN, 0, 9.0, -14), 6, "#fff6d6", MILLION_H - 0.2);
    tag(out, t, MILLION_H, "280 MILLION\nHOMES", add(PLAIN, 0, 30, -62), 40, "#ffe88a");
  } else if (id === 4) {
    tag(out, t, ZONES + 0.1, "TIME ZONES", add(SPACE, 0, 13.6, 0), 11, "#dbe8ff", H31 - 0.1);
    tag(out, t, H31, "31 HOURS\nOF DARKNESS", add(SPACE, 0, 14.2, 0), 13, "#ffe88a");
    // tiny team riding the edge of the night
    const a = 0.9 - t * 0.25, r = GLOBE_R * 1.22;
    team(out, cam, t, add(SPACE, Math.sin(a) * r * 0.9, 4.5 + Math.cos(t) * 0.3, Math.cos(a) * r), 0.45);
  } else if (id === 5 || id === 6) {
    const sx = dashX(t), x = TOWN[0] + sx, ridge = 6.6;
    // gifts land on every chimney Santa has passed
    for (let k = 0; k < CHIMNEYS.length; k++) {
      const ch = CHIMNEYS[k], u = (x - ch.x - 1) / 3; if (u <= 0) continue;
      gift(out, k, [ch.x, ch.y + 0.35, ch.z], 0.9 * pop(u));
    }
    const shut = id === 6 && t > BLINK - 0.05 && t < BLINK_SHUT + 0.25;
    if (id === 5 || t < BLINK) {
      const blur = cl((t - K25) / 1.5);
      out.places.push({ ...person(cam, { i: 7, o: SANTA, okey: "santa" }, x, ridge, TOWN[2] - 6, { side: true, mirror: false }, {}, { mode: "march", phase: q((t * 3.5) % 1, 8), expr: blur > 0.5 ? "nervous" : "grin" }, 1) });
      if (blur > 0) for (let k = 0; k < 3; k++) fxAt(out, `speed|${k}`, 400, 200, fxSpeed, back(cam, [x - 2.2 - k * 0.6, ridge + 0.6 + k * 0.5, TOWN[2] - 6], 0.1), 3 * blur, 1.4, 0, true);
    } else if (!shut) {
      who(out, cam, t, 7, SANTA, "santa", [x, ridge - 0.4, TOWN[2] - 6.2], { expr: t > H300 + 0.6 ? "dazed" : "relief_open", prop: "hips" }, 1, false);
      for (let i = 0; i < 3; i++) puff(out, t, BLINK_SHUT + 0.3 + i * 0.5, [x + 0.3, ridge + 2.2, TOWN[2] - 6], 0.6, i, 0.7);
    }
    tag(out, t, K25, "2,500 HOMES\nEVERY SECOND", [x + 0.3, 10.6, TOWN[2] - 6], 5.6, "#ffe88a", id === 6 ? BLINK : 1e9);
    tag(out, t, H300, "300 HOMES\nIN ONE BLINK", [x - 2, 11.0, TOWN[2] - 6], 6.5, "#ffe88a");
    snow(out, cam, t);
    // the blink: lids close over the lens and open again
    if (id === 6) {
      const c = t < BLINK ? 0 : t < BLINK_SHUT ? ease((t - BLINK) / 0.17) : 1 - ease((t - BLINK_SHUT - 0.12) / 0.2);
      if (c > 0.001) {
        const H = 2 * Math.tan((cam.fov * Math.PI) / 360) * 1.0, W = H * 9 / 16;
        for (const s of [1, -1]) {
          const p = cam.pos.clone().addScaledVector(cam.fwd, 1.0).addScaledVector(cam.up, s * (H * 0.5 + H * 0.3 - c * H * 0.32));
          fxAt(out, "lid", 800, 500, fxLid, [p.x, p.y, p.z], W * 1.6, H * 0.62, s > 0 ? 0 : Math.PI);
        }
      }
    }
  } else if (id >= 7 && id <= 10) {
    const c = add(SKY, 0, 0.6, 0);
    const heat = id === 9 ? (t < METEOR ? ease((t - DEER + 0.3) / 2.0) : 0) : 0;
    const soot = id === 10 || (id === 9 && t > METEOR) ? 1 : 0;
    const eye: DeerOpts["eye"] = soot ? "dazed" : (id === 8 && t > AIR) || (id === 9) ? "shock" : "open";
    const santa: Expr = id === 7 ? (t > X3000 + 0.2 ? "shock" : "grin") : id === 8 ? "nervous" : id === 9 ? "shock" : t > FLAT ? "dazed" : "shock";
    let sq: [number, number] | undefined;
    if (id === 10) {
      const u = ease((t - SQUASH) / (FLAT - SQUASH)), w = t > FLAT ? Math.sin((t - FLAT) * 22) * 0.08 * Math.exp(-(t - FLAT) * 3) : 0;
      const sy = 1 - 0.68 * u + w; sq = [Math.min(1.7, 1 / Math.sqrt(sy)), sy];
    }
    team(out, cam, t, c, 1, { heat, soot, eye, santa, sq });
    // speed lines streaming past
    const sp = id === 7 ? (t > X3000 ? 1 : 0.5) : 1;
    for (let k = 0; k < 6; k++) {
      const xx = 12 - ((t * 40 * sp + k * 7) % 30);
      fxAt(out, `speed|${k % 3}`, 400, 200, fxSpeed, add(SKY, xx, -1.5 + k * 0.9, 1.5 + (k % 2) * 1.5), 4, 1.2, 0, true);
    }
    if (id === 7) {
      tag(out, t, KM, "1,000 km\nEVERY SECOND", add(SKY, 3.5, 4.4, 0), 5.2, "#ffe88a", X3000 - 0.1);
      tag(out, t, X3000 + 0.1, "× 3,000\nSPEED OF SOUND", add(SKY, 4, 4.6, 0), 6, "#ffe88a");
      const u = (t - X3000) / 0.6;
      if (u > 0 && u < 1) { const k = q(u, 12); fxAt(out, `ring|${k}`, 400, 400, (p) => fxRing(p, k), add(SKY, 8, 1, 0.5), 3 + 10 * u, 3 + 10 * u, 0, true); }
    }
    if (id === 8) {
      tag(out, t, AIR + 0.3, "AIR PILES UP", add(SKY, 7.6, 3.9, 0), 3.6, "#dbe8ff");
      for (let i = 0; i < 5; i++) puff(out, t, AIR + i * 0.4, add(SKY, 10.2, 1.0 + (i % 3 - 1) * 0.8, 0.3), 1.6, i, 0.8);
    }
    if (id === 9 && t > METEOR - 0.05) {
      const u = (t - METEOR + 0.05) / 0.35;
      if (u < 1) { const k = q(u, 10); fxAt(out, `burst|${k}`, 500, 500, (p) => fxBurst(p, k, "#ffd27a"), add(SKY, 5, 1.2, 1), 12, 12, 0, true); }
      for (let i = 0; i < 6; i++) puff(out, t, METEOR + i * 0.12, add(SKY, 3 + i * 0.9, 1.3 + (i % 2) * 0.6, 0.6), 2.2, i, 0.9);
    }
    if (id === 10) {
      tag(out, t, SANTA_T + 0.3, "THOUSANDS\nOF g", add(SKY, -0.2, 3.2, 0), 2.2, "#ffe88a");
      for (let i = 0; i < 3; i++) puff(out, t, 40.2 + i * 0.7, add(SKY, 4 + i, 1.8, 0), 1.2, i, 0.9);
    }
  } else if (id === 11) {
    // the kid in front of the tree, staring at us
    who(out, cam, t, 1100, { ...YOU, build: "kid" }, "kidyou", add(HOME, 0.4, 0, -1.0), { expr: t > PRESENTS - 0.3 ? "nervous" : "neutral", facing: 0 }, 1);
    const pile: [number, number, number][] = [[-2.5, 0, -1.9], [-1.5, 0, -1.8], [-2.0, 0.25, -1.6], [-1.1, 0, -1.5], [-2.8, 0, -1.5], [-0.8, 0, -2.0]];
    pile.forEach(([x, y, z], i) => { const u = pop((t - WHO - 0.15 * i) / 0.3); if (u > 0) gift(out, i, add(HOME, x, y + 0.28 * u, z), 0.55 * u); });
    tag(out, t, WHO + 0.2, "?", add(HOME, 0.4, 2.0, -1.0), 0.6, "#ffe88a");
  } else if (id === 12) {
    // mum and dad (in a Santa hat) sneaking in with the presents: caught
    const caught = t > BEHIND + 0.6;
    const tip = caught ? 0 : Math.abs(Math.sin(t * 5)) * 0.05;
    const dadE: Expr = !caught ? "whistle" : t > DAD_T ? "grin" : "shock";
    const mumE: Expr = !caught ? "whistle" : t > MUM_T ? "nervous" : "shock";
    who(out, cam, t, 1201, MUM, "mum", add(HOME, -1.05, tip, 2.5), { expr: mumE, look: 1 }, 1);
    who(out, cam, t, 1202, DAD_SANTA, "dadsanta", add(HOME, 0.15, tip, 2.6), { expr: dadE, look: -1 }, 1.05);
    gift(out, 1, back(cam, add(HOME, -1.0, 1.0 + tip, 2.5), -0.2), 0.5);
    gift(out, 3, back(cam, add(HOME, 0.25, 1.05 + tip, 2.6), -0.2), 0.6);
    gift(out, 0, back(cam, add(HOME, 0.55, 1.4 + tip, 2.6), -0.25), 0.45);
    tag(out, t, MUM_T - 0.1, "MUM", add(HOME, -1.05, 2.35, 2.5), 0.75, "#ffd0dc");
    tag(out, t, DAD_T - 0.1, "DAD", add(HOME, 0.15, 2.5, 2.6), 0.75, "#dbe8ff");
    tag(out, t, 50.6, "MERRY CHRISTMAS!", add(HOME, -0.45, 2.95, 2.6), 1.8, "#ffe88a");
    void LOOK;
  }
  return out;
};
