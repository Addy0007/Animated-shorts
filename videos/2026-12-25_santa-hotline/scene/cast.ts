// Who is where per frame: pure function of shot id + time (+ camera basis for layering the sleigh team).
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, YOU, COLONEL, airman, fxPuff } from "../../../src/library/characters/people";
import { fxShout } from "../../../src/library/characters/labels";
import { fxSpeech } from "../../../src/library/characters/bubbles";
import { fxNews, fxRotary, fxRadar, fxTablet } from "../../../src/library/characters/retro";
import { sleighTeam } from "../../../src/library/characters/sleighteam";
import { Stage, CamInfo, Place, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { V3, HOME, TABLE, NUM, BASE, SKY, MOD, YEAR, NUMBER, TYPO, SECRET, PICK, ASK, HO, YES, MORE, RADAR, SLEIGH, SINCE, SEVENTY, LIVE, HANG } from "./story";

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
/** big lettering that slams in (overshoot + a small wobble) */
const shout = (out: St, t: number, t0: number, text: string, at: V3, w: number, fill?: string, t1 = 1e9, rot = 0) => {
  const u = (t - t0) / 0.23, o = Math.min(1, (t1 - t) / 0.12); if (u <= 0 || o <= 0) return;
  const s = q((u < 1 ? 1.7 - 0.7 * pop(u) : 1 + 0.015 * Math.sin(t * 7)) * o, 60) * w;
  fxAt(out, `shout|${text}|${fill ?? ""}`, 800, 360, (p) => fxShout(p, text, fill), at, s, s * 0.45, rot);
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
const KID55: Outfit = { ...YOU, build: "kid", jacket: "#ffc03a", pants: "#e8902a", hair: "#7a4526" };
const KIDNOW: Outfit = { ...YOU, build: "kid", jacket: "#3fc0c8", pants: "#2f9aa8", hair: "#2a2a2a", skin: "#c99067" };
const KIDTWO: Outfit = { ...YOU, build: "kid", jacket: "#ffc03a", pants: "#e8902a", hair: "#3a2018", skin: "#e8b48a" };
const SANTA_COL: Outfit = { ...COLONEL, hat: "santa", cap: "#d8323a" };

const COLP: V3 = add(BASE, 0, 0, -0.6);                 // colonel behind his desk
const REDP: V3 = add(BASE, 0.45, 1.02, 0.2);            // red phone on the desk
const KIDP: V3 = add(HOME, 0.05, 0, -1.0);
const PH55: V3 = add(HOME, 0.72, 0.9, -0.95);           // home phone
export const DESKS: [number, number][] = [[-0.95, 1.7], [0.95, 1.7], [-1.35, -1.55], [1.35, -1.55]];
/** idle life: slow sway + small head tilt, quantised so cards still cache */
const sway = (t: number, k = 1, i = 0) => ({ tilt: q(1.6 * k * Math.sin(t * 2.3 + i), 2), headTilt: q(3 * k * Math.sin(t * 3.1 + i * 2), 2) });
/** squash and stretch on the last placed character: bounce at `rate` per second */
const bounce = (out: St, t: number, amp: number, rate = 5, i = 0) => { const p = out.places[out.places.length - 1], b = Math.sin((t * rate + i) * Math.PI * 2) * amp; p.sy = 1 + b; p.sx = 1 - b * 0.7; };
/** one hit (jump) at t0 */
const hit = (out: St, t: number, t0: number, amp = 0.16) => { const u = t - t0; if (u < 0 || u > 0.5) return; const p = out.places[out.places.length - 1], b = amp * Math.sin(u * 22) * (1 - u / 0.5); p.sy = 1 + b; p.sx = 1 - b * 0.7; };

const colonel = (out: St, cam: CamX, t: number, e: Expr, o: { hat?: boolean; picked?: boolean; ring?: boolean; k?: number; look?: number } = {}) => {
  who(out, cam, t, 50, o.hat ? SANTA_COL : COLONEL, o.hat ? "colS" : "col", COLP, { expr: e, facing: 0, look: o.look, prop: o.picked ? "phone_red" : "hips", ...sway(t, o.k ?? 1) }, 1);
  phone(out, t, REDP, 0.44, RED, !!o.ring, !!o.picked);
};
const airmen = (out: St, cam: CamX, t: number, from: number, state: (i: number) => [Expr, boolean, boolean]) => DESKS.forEach(([x, z], i) => {
  if (i < from) return; const [e, hat, on] = state(i);
  who(out, cam, t, 60 + i, hat ? { ...airman(i), hat: "santa", cap: "#d8323a" } : airman(i), `air${i}${hat ? "s" : ""}`, add(BASE, x, 0, z - 0.55), { expr: e, prop: on ? "phone" : null, ...sway(t, 1.3, i) }, 1);
  if (on || e === "shock") bounce(out, t, 0.02, 3, i * 0.3);
  phone(out, t + i * 0.3, add(BASE, x + 0.3, 0.95, z + 0.05), 0.36, "#3a3a46", !on && e === "shock" && from === 0, on);
});

export const stage = (id: number, t: number, cam: CamX): St => {
  const out: St = { places: [], fx: [] };
  setLightName("day");
  if (id === 1) {
    who(out, cam, t, 10, KID55, "kid55", KIDP, { expr: t > 1.35 ? "laugh" : "grin", prop: "notebook", ...sway(t, 1.6) }); hit(out, t, 1.4, 0.12);
    phone(out, t, PH55, 0.42, "#34343e", false, false);
    shout(out, t, YEAR - 0.1, "1955", add(HOME, 0, 1.95, -0.9), 1.25, "#ffd23a", 1e9, 0.05);
  } else if (id === 2 || id === 3) {
    const circle = cl((t - NUMBER) / 0.7), typo = cl((t - TYPO) / 0.15);
    fxAt(out, `news|${q(circle, 12)}|${q(typo, 4)}`, 800, 1000, (p) => fxNews(p, circle, typo), add(TABLE, 0, 0.004, 0), 0.8, 1.0, 0, false, true);
    if (id === 3) shout(out, t, TYPO, "TYPO!", add(NUM, 0, 0.1, -0.2), 0.36, "#ff5a4a", 1e9, 0.1);
  } else if (id === 5) {
    who(out, cam, t, 10, KID55, "kid55", KIDP, { expr: t > 8.3 ? "grin" : "smile", prop: "phone", facing: 1, ...sway(t, 1.5) }); hit(out, t, 8.1);
    phone(out, t, PH55, 0.42, "#34343e", false, true);
  } else if (id === 9) {
    const talk = t > ASK - 0.05;
    who(out, cam, t, 10, KID55, "kid55", KIDP, { expr: talk ? (Math.floor(t * 7) % 2 ? "laugh" : "smile") : "smile", prop: "phone", ...sway(t, 1.6) }); hit(out, t, ASK, 0.1);
    phone(out, t, PH55, 0.42, "#34343e", false, true);
    bubble(out, t, ASK - 0.05, "Are you\nSanta Claus?", add(KIDP, 0.02, 1.6, 0.15), 0.82, 0);
  } else if (id === 6) {
    airmen(out, cam, t, 2, () => ["shock", false, false]);
    colonel(out, cam, t, t > 10.5 ? "shock" : "stern", { ring: true });
    shout(out, t, SECRET + 1.2, "TOP SECRET", add(BASE, 0.05, 2.12, -0.5), 1.15, "#ff5a4a", 1e9, 0.06);
  } else if (id === 7) {
    airmen(out, cam, t, 2, () => ["nervous", false, false]);
    colonel(out, cam, t, "stern", { ring: t < PICK - 0.1, picked: t > PICK - 0.1 }); hit(out, t, PICK - 0.1, 0.1);
  } else if (id === 8) {
    airmen(out, cam, t, 2, () => ["shock", false, false]);
    colonel(out, cam, t, t > 14.1 ? "nervous" : "stern", { picked: true, k: 1.5 });
    shout(out, t, 14.05, "EMERGENCY!", add(BASE, -0.06, 2.25, -0.5), 1.12, "#ff4a3a", 1e9, 0.04);
  } else if (id === 10) {
    colonel(out, cam, t, t < 19.4 ? "stern" : "nervous", { picked: true, k: 0.6, look: t < 19.4 ? 0 : q(Math.sin(t * 7), 2) });
  } else if (id === 11) {
    const hat = t > YES;
    airmen(out, cam, t, 2, () => [t > YES + 0.3 ? "laugh" : "shock", false, false]);
    colonel(out, cam, t, "laugh", { picked: true, hat, k: 2 }); const cp = out.places[out.places.length - 1];
    if (t < YES) { const b = 0.05 * Math.sin((t - HO) * Math.PI * 2 * 3.1); cp.sy = 1 + b; cp.sx = 1 - b * 0.7; } else hit(out, t, YES, 0.12);
    puff(out, t, YES - 0.06, add(COLP, 0, 1.8, 0.2), 0.9, 1);
    ["HO", "HO", "HO!"].forEach((w, i) => shout(out, t, [HO, 20.88, 21.18][i] - 0.04, w, add(COLP, (i - 1) * 0.4 - 0.05, 2.12 + 0.17 * i, 0.3), 0.85 + i * 0.14, ["#ffd23a", "#5ad06a", "#ff5a4a"][i], YES - 0.02, 0.12 - i * 0.1));
    bubble(out, t, YES + 0.1, "Yes, I am!", add(COLP, 0.05, 2.35, 0.2), 0.95, 0);
  } else if (id === 12) {
    colonel(out, cam, t, "laugh", { hat: true, picked: true });
    airmen(out, cam, t, 0, (i) => (t > MORE + 0.3 + i * 0.16 ? ["laugh", true, true] : ["shock", false, false]));
  } else if (id === 13) {
    const a = t * 3.6, seen = t > SLEIGH - 0.1, bl = cl((t - RADAR - 0.35) / 0.3), v = cl((t - RADAR) / 2), bx = 0.5 - 0.75 * v, by = -0.4 + 0.25 * v, e: Expr = seen ? "laugh" : t > RADAR + 0.35 ? "shock" : "neutral";
    who(out, cam, t, 50, SANTA_COL, "colS", add(BASE, -0.38, 0.12, -0.35), { expr: e, ...sway(t) }); hit(out, t, SLEIGH - 0.1);
    who(out, cam, t, 60, { ...airman(0), hat: "santa", cap: "#d8323a" }, "air0s", add(BASE, 0.4, 0.05, -0.4), { expr: e, ...sway(t, 1, 2) }); hit(out, t, SLEIGH);
    fxAt(out, `radar|${q(a % 6.2832, 24)}|${q(bl, 4)}|${q(bx, 30)}|${q(by, 30)}`, 600, 600, (p) => fxRadar(p, a, bl, bx, by), add(BASE, 0, 0.8, 0.62), 0.86, 0.86);
  } else if (id === 14) {
    sleighTeam(out, cam, t, add(SKY, 0, 2.6 + 0.35 * Math.sin(t * 2.4), 0), 1, { santa: "laugh" });
    const yr = Math.min(2026, 1955 + Math.floor(72 * ease((t - SINCE + 0.7) / 2.3)));
    shout(out, t, 27.4, String(yr), add(SKY, 3, 7.4, 0), 6, "#ffd23a", SEVENTY - 0.05); shout(out, t, SEVENTY - 0.05, "70+ YEARS", add(SKY, 3, 7.4, 0), 7.2, "#ffd23a");
  } else if (id === 15) {
    who(out, cam, t, 20, KIDNOW, "kidnow", add(MOD, -0.33, 0.45, -1.3), { mode: "sit", expr: t > 32 ? "laugh" : "grin", facing: 1, ...sway(t, 1.4) }, 1, false); hit(out, t, LIVE, 0.1);
    who(out, cam, t, 21, KIDTWO, "kidtwo", add(MOD, 0.36, 0.45, -1.35), { mode: "sit", expr: t > 32 ? "shock" : "smile", facing: -1, ...sway(t, 1.4, 2) }, 1, false); hit(out, t, LIVE + 0.06, 0.1);
    const u = cl((t - 30.8) / 3); fxAt(out, `tab|${q(u, 60)}`, 700, 480, (p) => fxTablet(p, u), add(MOD, 0, 0.78, -0.85), 0.72, 0.49, q(0.04 * Math.sin(t * 2), 60));
  } else if (id === 16) {
    airmen(out, cam, t, 2, () => ["laugh", true, true]);
    colonel(out, cam, t, t > HANG ? "smile_closed" : "grin", { hat: true, picked: true, k: 1.3 }); hit(out, t, HANG, 0.08);
  }
  return out;
};
