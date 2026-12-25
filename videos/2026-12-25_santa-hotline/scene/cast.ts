// Who is where per frame: pure function of shot id + time (+ camera basis for layering the sleigh team).
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, YOU, COLONEL, airman, fxPuff } from "../../../src/library/characters/people";
import { fxTag } from "../../../src/library/characters/labels";
import { fxSpeech } from "../../../src/library/characters/bubbles";
import { fxNews, fxRotary, fxHandset, fxRadar, fxTablet } from "../../../src/library/characters/retro";
import { sleighTeam } from "../../../src/library/characters/sleighteam";
import { Stage, CamInfo, Place, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import {
  V3, HOME, PAPER, NUM, BASE, SKY, MOD, YEAR, AD, NUMBER, TYPO, EVE, DIAL, SECRET, HOTLINE, COL, PICK, EMERG, ASK, PAUSE, HO, YES,
  MORE, RADAR, SLEIGH, SINCE, SEVENTY, MILLIONS, TRACK, BECAUSE, HANG,
} from "./story";

export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
type Sq = Place & { sx?: number; sy?: number };
type St = { places: Sq[]; fx: Stage["fx"] };

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: St, cam: CamX, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], at[1], at[2], scale, 1);
};
const fxAt = (out: St, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number, soft = false, flat = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft, flat });
const tag = (out: St, t: number, t0: number, text: string, at: V3, w: number, fill?: string, t1 = 1e9) => {
  const u = (t - t0) / 0.3, o = Math.min(1, (t1 - t) / 0.25); if (u <= 0 || o <= 0) return;
  const s = q(pop(u) * o, 30) * w;
  fxAt(out, `tag|${text}|${fill ?? ""}`, 600, 260, (p) => fxTag(p, text, fill), at, s, s * 260 / 600);
};
const bubble = (out: St, t: number, t0: number, text: string, at: V3, w: number, tail: -1 | 0 | 1, t1 = 1e9) => {
  const u = (t - t0) / 0.3, o = Math.min(1, (t1 - t) / 0.25); if (u <= 0 || o <= 0) return;
  const s = q(pop(u) * o, 30) * w;
  fxAt(out, `speech|${text}|${tail}`, 640, 440, (p) => fxSpeech(p, text, { tail }), at, s, s * 440 / 640);
};
const puff = (out: St, t: number, t0: number, at: V3, w: number, i: number, dur = 0.6) => {
  const u = (t - t0) / dur; if (u <= 0 || u >= 1) return;
  const k = q(u, 12); fxAt(out, `puff|${k}`, 400, 400, (p) => fxPuff(p, k), add(at, 0, u * w * 0.3, 0), w * (0.6 + u * 0.6), w * (0.6 + u * 0.6), i, true);
};
const phone = (out: St, t: number, at: V3, w: number, colr: string, ringing: boolean, lifted: boolean) => {
  const r = ringing ? q((t * 1.6) % 1, 16) : 0;
  fxAt(out, `rot|${colr}|${r}|${lifted}`, 500, 400, (p) => fxRotary(p, colr, r, lifted), at, w, w * 0.8);
};
const RED = "#c8202c";
const KID55: Outfit = { ...YOU, build: "kid", jacket: "#e8a0b0", pants: "#e8a0b0", hair: "#6a4a30" };
const KIDNOW: Outfit = { ...YOU, build: "kid", jacket: "#7fb8e8", pants: "#6aa4d8", hair: "#2a2a2a", skin: "#c99067" };
const SANTA_COL: Outfit = { ...COLONEL, hat: "santa", cap: "#d8323a" };

// positions
const COLP: V3 = add(BASE, 0, 0, -0.6);                 // colonel behind his desk
const REDP: V3 = add(BASE, 0.55, 1.04, 0.2);            // red phone on the desk
const KIDP: V3 = add(HOME, 1.35, 0, -1.1);              // kid by the phone table
const PH55: V3 = add(HOME, 2.15, 0.92, -1.45);          // home phone
export const DESKS: [number, number][] = [[-1.3, 2.0], [1.3, 2.0], [-1.45, -1.5], [1.45, -1.5]];

/** the colonel, with the red phone on the desk and (once picked up) the handset at his ear */
const colonel = (out: St, cam: CamX, t: number, e: Expr, hat: boolean, picked: boolean, ring: boolean) => {
  who(out, cam, t, 50, hat ? SANTA_COL : COLONEL, hat ? "colS" : "col", COLP, { expr: e, facing: 0 }, 1);
  phone(out, t, REDP, 0.5, RED, ring && !picked, picked);
  if (picked) fxAt(out, `hs|${RED}`, 300, 160, (p) => fxHandset(p, RED), add(COLP, 0.27, 1.5, 0.15), 0.36, 0.19, -1.35);
};
const kid55 = (out: St, cam: CamX, t: number, e: Expr, lifted: boolean) => {
  who(out, cam, t, 10, KID55, "kid55", KIDP, { expr: e, facing: 1 }, 1);
  phone(out, t, PH55, 0.42, "#2a2a30", false, lifted);
  if (lifted) fxAt(out, "hs|#2a2a30", 300, 160, (p) => fxHandset(p, "#2a2a30"), add(KIDP, 0.2, 0.98, 0.12), 0.26, 0.14, -1.35);
};

export const stage = (id: number, t: number, cam: CamX): St => {
  const out: St = { places: [], fx: [] };
  setLightName("day");

  if (id === 1 || id === 2) {
    const circle = cl((t - NUMBER) / 0.8), typo = cl((t - TYPO) / 0.25);
    fxAt(out, `news|${q(circle, 12)}|${q(typo, 4)}`, 800, 1000, (p) => fxNews(p, circle, typo), add(PAPER, 0, 0.002, 0), 0.8, 1.0, 0, false, true);
    if (id === 1) { tag(out, t, YEAR, "1955", add(PAPER, 0, 0.35, -0.35), 0.55, "#fff6d6"); tag(out, t, AD + 1.0, "CALL SANTA!", add(PAPER, 0.16, 0.3, 0.05), 0.5, "#ffe88a"); }
    if (id === 2) tag(out, t, TYPO + 0.1, "TYPO!", add(NUM, 0, 0.14, -0.12), 0.24, "#ffb0b0");
  } else if (id === 3 || id === 6) {
    const lifted = t > DIAL - 0.1;
    const e: Expr = id === 6 ? (t > ASK - 0.2 ? "smile" : "neutral") : lifted ? "smile" : "grin";
    kid55(out, cam, t, e, lifted);
    if (id === 3) tag(out, t, EVE, "CHRISTMAS EVE", add(HOME, 1.4, 1.95, -1.6), 1.1, "#ffe88a");
    if (id === 6) bubble(out, t, ASK - 0.1, "Are you\nSanta Claus?", add(KIDP, -0.2, 1.45, 0.1), 0.5, 1);
  } else if (id === 4) {
    colonel(out, cam, t, "stern", false, false, true);
    tag(out, t, SECRET, "TOP SECRET", add(BASE, 0.4, 1.6, 0.25), 0.45, "#ffb0b0");
    tag(out, t, HOTLINE - 0.1, "MILITARY\nHOTLINE", add(BASE, 0, 3.0, -0.6), 1.6, "#dbe8ff");
  } else if (id === 5) {
    const picked = t > PICK;
    colonel(out, cam, t, t > EMERG ? "stern" : picked ? "neutral" : "stern", false, picked, true);
    tag(out, t, COL, "COL. HARRY SHOUP", add(BASE, 0.1, 2.45, -0.6), 1.1, "#fff6d6", EMERG - 0.2);
    tag(out, t, EMERG, "EMERGENCIES\nONLY", add(BASE, 0.1, 2.45, -0.6), 1.1, "#ffb0b0");
  } else if (id === 7) {
    const e: Expr = t < PAUSE + 0.4 ? "stern" : t < HO - 0.15 ? "nervous" : t < YES ? "laugh" : "grin";
    const hat = t > YES + 0.1;
    colonel(out, cam, t, e, hat, true, false);
    puff(out, t, YES + 0.05, add(COLP, 0, 1.8, 0.1), 0.7, 1);
    bubble(out, t, HO - 0.05, "HO HO HO!", add(COLP, -0.25, 2.1, 0.1), 0.6, 1, YES - 0.1);
    bubble(out, t, YES - 0.05, "Yes, I am!", add(COLP, -0.25, 2.1, 0.1), 0.6, 1);
  } else if (id === 8) {
    colonel(out, cam, t, "laugh", true, true, false);
    DESKS.forEach(([x, z], i) => {
      const ans = t > MORE + 0.6 + i * 0.25;
      who(out, cam, t, 60 + i, ans ? { ...airman(i), hat: "santa", cap: "#d8323a" } : airman(i), `air${i}${ans ? "s" : ""}`, add(BASE, x, 0, z - 0.75), { expr: ans ? "laugh" : "shock" }, 1);
      phone(out, t + i * 0.3, add(BASE, x + 0.35, 0.96, z), 0.4, "#2a2a30", !ans, ans);
      if (ans) fxAt(out, "hs|#2a2a30", 300, 160, (p) => fxHandset(p, "#2a2a30"), add(BASE, x + 0.27, 1.5, z - 0.6), 0.36, 0.19, -1.35);
    });
  } else if (id === 9) {
    const a = t * 3.2, blip = cl((t - RADAR - 0.4) / 0.4);
    const bx = 0.45 - 0.5 * cl((t - RADAR) / 3), by = -0.35 + 0.2 * cl((t - RADAR) / 3);
    fxAt(out, `radar|${q(a % 6.2832, 24)}|${q(blip, 4)}|${q(bx, 30)}|${q(by, 30)}`, 600, 600, (p) => fxRadar(p, a, blip, bx, by), add(BASE, -4.4, 1.55, -2.55), 0.78, 0.78);
    tag(out, t, SLEIGH - 0.4, "SANTA\nSPOTTED!", add(BASE, -4.4, 2.15, -2.5), 0.6, "#b8ffcc");
  } else if (id === 10) {
    sleighTeam(out, cam, t, add(SKY, 0, 0.6, 0), 1, { santa: "laugh" });
    const yr = Math.min(2026, 1955 + Math.floor(72 * ease((t - SINCE - 0.3) / 3.6)));
    tag(out, t, SINCE, String(yr), add(SKY, 3.0, 4.3, 0), 3.6, "#fff6d6", SEVENTY + 0.6);
    tag(out, t, SEVENTY + 0.6, "70+ YEARS", add(SKY, 3.0, 4.3, 0), 4.4, "#ffe88a");
  } else if (id === 11) {
    who(out, cam, t, 20, KIDNOW, "kidnow", add(MOD, 0, 0.45, -1.5), { mode: "sit", expr: t > TRACK ? "laugh" : "grin" }, 1, false);
    const u = cl((t - MILLIONS) / 4);
    fxAt(out, `tab|${q(u, 30)}`, 700, 480, (p) => fxTablet(p, u), add(MOD, 0, 0.72, -1.05), 0.5, 0.34);
    tag(out, t, MILLIONS, "MILLIONS\nTRACK SANTA", add(MOD, 0, 1.8, -1.5), 1.0, "#ffe88a");
  } else if (id === 12) {
    colonel(out, cam, t, t > HANG ? "smile_closed" : "grin", true, true, false);
    tag(out, t, BECAUSE + 0.4, "THANKS,\nCOLONEL", add(BASE, 0, 2.3, -0.6), 0.95, "#ffe88a");
  }
  return out;
};
