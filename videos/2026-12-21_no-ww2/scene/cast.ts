// Who is where per frame: pure function of shot id + time (+ the rocket's position for its flame).
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, commuter, elder, STUDENT, SCIENTIST, fxBurst, fxPuff, townsfolk } from "../../../src/library/characters/people";
import { fxCross } from "../../../src/library/characters/leafy";
import { fxTag, fxPhone, fxRadio } from "../../../src/library/characters/labels";
import { fxSpeed } from "../../../src/library/characters/animals";
import { fxAtlas } from "../../../src/library/environments/worldmap/map";
import { Stage, CamInfo, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { altColor, ALT_LATE } from "./mapstate";
import {
  V3, mp, FIELD, HOME, CLASS, WW2, NEVER, SURVIVE, MILLION, FRANCE, GER, WALL, KOREA, POLAND, LONGER, UN, UN_X, COLD, COLD_X,
  RUSHED, MOON, SLIP, DECADES, GRAND, GADGETS, ATLAS, DIFFERENT, ROCKETS,
} from "./story";

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], at[1], at[2], scale, 1);
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft });
/** label tag that pops in at t0 (and out at t1) */
const tag = (out: Stage, t: number, t0: number, text: string, at: V3, w: number, fill?: string, t1 = 1e9) => {
  const u = (t - t0) / 0.3, o = Math.min(1, (t1 - t) / 0.25); if (u <= 0 || o <= 0) return;
  const s = q(pop(u) * o, 30) * w;
  fxAt(out, `tag|${text}|${fill ?? ""}`, 600, 260, (p) => fxTag(p, text, fill), at, s, s * 260 / 600);
};
/** red cross that slams on at t0 */
const cross = (out: Stage, t: number, t0: number, at: V3, w: number) => {
  const u = (t - t0) / 0.25; if (u <= 0) return;
  const s = q(pop(u), 30) * w; fxAt(out, "cross", 300, 300, fxCross, at, s, s);
};
const puff = (out: Stage, t: number, t0: number, at: V3, w: number, i: number) => {
  const u = (t - t0) / 0.6; if (u <= 0 || u >= 1) return;
  const k = q(u, 12); fxAt(out, `puff|${k}`, 400, 400, (p) => fxPuff(p, k), add(at, 0, u * w * 0.3, 0), w * (0.6 + u * 0.6), w * (0.6 + u * 0.6), i, true);
};
const OUT = (i: number) => (i % 3 ? commuter(i) : townsfolk(i));
/** rocket flame (300 x 500): teardrop of yellow inside orange, flickering with ph */
const flame = (p: Pen, ph: number) => {
  const g = p.g, L = 470 - 40 * Math.sin(ph * 6.28);
  for (const [w, c, k] of [[120, "#ff7a2a", 1], [80, "#ffc23a", 0.8], [40, "#fff3b0", 0.6]] as [number, string, number][]) {
    g.beginPath(); g.moveTo(150 - w, 20); g.quadraticCurveTo(150 - w * 0.8, 20 + L * k * 0.6, 150, 20 + L * k); g.quadraticCurveTo(150 + w * 0.8, 20 + L * k * 0.6, 150 + w, 20); g.closePath(); g.fillStyle = c; g.fill();
  }
};
const ok = (i: number) => (i % 3 ? `c${i % 12}` : `t${i % 8}`);

export const stage = (id: number, t: number, cam: CamInfo, rocket: THREE.Vector3): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");

  if (id === 1) {
    tag(out, t, WW2, "WORLD WAR II\n1939 - 1945", mp(11, 49, 26), 56, "#fff6d6", 3.3);
    if (t < 3.3) cross(out, t, NEVER + 0.25, mp(11, 49, 28), 50);
  } else if (id === 2) {
    // survivors pop up across Western and Central Europe, then wave
    for (let i = 0; i < 64; i++) {
      const lon = -3 + hh(i, 1) * 26, lat = 44 + hh(i, 2) * 10;
      if (lon < 0 && lat > 50) continue; // keep them off the sea
      const u = (t - SURVIVE - hh(i, 3) * 1.3) / 0.3; if (u <= 0) continue;
      const s = 1.6 * pop(u);
      const e: Expr = t > FRANCE ? (i % 2 ? "grin" : "smile") : (i % 3 ? "smile" : "relief_open");
      who(out, cam, t, 200 + i, OUT(i), ok(i), mp(lon, lat), { expr: e, wave: i % 4 === 0 ? q((t * 1.3 + hh(i, 5)) % 1, 12) : undefined }, s);
    }
    tag(out, t, MILLION, "+70 MILLION", mp(8, 52, 12), 16, "#ffe88a", 7.6);
    tag(out, t, FRANCE + 0.2, "≈ ALL OF\nFRANCE", mp(2.5, 48.8, 9.5), 17, "#fff6d6");
  } else if (id === 4) {
    tag(out, t, 12.9, "WEST", mp(8, 51.5, 3), 6.5, "#dbe8ff", GER + 0.9);
    tag(out, t, 12.9, "EAST", mp(13.2, 52, 3), 6.5, "#ffdcdc", GER + 0.9);
    tag(out, t, 13.0, "1949 - 1990", mp(10.5, 54.6, 4), 10, "#fff6d6", 14.6);
    for (let i = 0; i < 10; i++) puff(out, t, WALL + 0.25 + (i % 5) * 0.06, mp(10.4 + (i % 4) * 0.25 + (i > 6 ? 2.8 : 0), 50.6 + i * 0.32, 0.8), 2.4, i);
    tag(out, t, WALL + 0.1, "NO WALL", mp(12.8, 53.9, 4), 8, "#ffe88a");
  } else if (id === 5) {
    tag(out, t, KOREA + 0.1, "SPLIT 1945", mp(129.8, 38.6, 3), 7, "#fff6d6", 19.9);
    tag(out, t, 20.4, "ONE KOREA", mp(129.6, 39.6, 3), 7.5, "#ffe88a");
  } else if (id === 6) {
    tag(out, t, POLAND + 0.1, "POLAND", mp(19, 54.4, 5), 13, "#fff6d6", 23.0);
    tag(out, t, 24.5, "1938 BORDERS", mp(24.5, 56.4, 5), 15, "#ffe88a");
  } else if (id === 7) {
    tag(out, t, LONGER - 0.1, "+ DECADES", mp(22, 33, 40), 60, "#ffe88a");
  } else if (id === 8) {
    tag(out, t, UN - 0.6, "UNITED\nNATIONS", mp(-74, 41.2, 9.2), 5.2, "#dbe8ff", 33.6);
    cross(out, t, UN_X, mp(-74, 41.2, 9.5), 4.6);
    tag(out, t, COLD - 0.2, "COLD WAR", mp(20, 58, 14), 26, "#dbe8ff");
    cross(out, t, COLD_X + 0.25, mp(20, 58, 15), 20);
  } else if (id === 9) {
    // a scientist watches the future rush by
    who(out, cam, t, 900, SCIENTIST, "sci", add(FIELD, 1.8, 0, 4), { expr: t > RUSHED + 0.4 ? "shock" : "neutral", look: -1 }, 2.4);
    tag(out, t, RUSHED - 0.05, "FAST-FORWARD ▶▶", add(FIELD, -1, 11, 4), 8.5, "#ffe88a", 39.4);
    for (let k = 0; k < 3; k++) if (t > 38.6 && t < 40.4) fxAt(out, `speed|${k}`, 400, 200, fxSpeed, add(FIELD, -12 - k * 5, 15 + k * 1.2, -17), 8, 3, 0, true);
    for (const [k, txt, x] of [[0, "JETS", -4], [1, "COMPUTERS", -4.5], [2, "ROCKETS", 3.5]] as [number, string, number][]) {
      const t0 = [38.77, 39.61, ROCKETS][k]; tag(out, t, t0 + 0.1, txt, add(FIELD, x, k === 0 ? 18.5 : k === 1 ? 5.4 : 15.5, k === 0 ? -17 : k === 1 ? -1 : -6), k === 0 ? 6 : 5, "#fff6d6");
    }
  } else if (id === 10) {
    // flame + smoke under the rocket while it climbs; it sputters on "slip"
    const fl = t > MOON - 0.25, sput = t > SLIP ? 0.45 + 0.45 * Math.abs(Math.sin(t * 19)) : 1;
    if (fl) {
      const ph = q((t * 6) % 1, 8);
      fxAt(out, `flame|${ph}`, 300, 500, (p) => flame(p, ph), [rocket.x, rocket.y - 1.9, rocket.z + 1.2], 3 * sput, 5 * sput);
      for (let i = 0; i < 5; i++) puff(out, t, MOON - 0.2 + i * 0.25, add(FIELD, 3 + (i - 2) * 2.2, 1.2, -6), 6, i);
    }
    tag(out, t, MOON + 0.1, "MOON: 1969", add(FIELD, -5, 40, -4), 9, "#fff6d6");
    cross(out, t, SLIP + 0.2, add(FIELD, -5, 40, -3.5), 7);
    tag(out, t, DECADES + 0.1, "MAYBE\n2000s?", add(FIELD, -5, 33.5, -4), 9, "#ffe88a");
  } else if (id === 11) {
    // the kid on the sofa; grandparents keep arriving
    const sofaY = 0.47, z = HOME[2] - 0.95;
    const kidE: Expr = t > GADGETS + 0.5 ? "dazed" : "smile";
    who(out, cam, t, 1100, STUDENT, "kid", [HOME[0], sofaY, z], { mode: "sit", expr: kidE }, 1, false);
    const seats: [number, number, number][] = [[-0.8, sofaY, 0], [0.8, sofaY, 0], [-1.6, sofaY, 0.02], [1.6, sofaY, 0.02], [-0.4, 0, -1.75], [0.45, 0, -1.8], [-1.25, 0, -1.7], [1.3, 0, -1.75], [-2.1, 0, -1.65], [2.15, 0, -1.7]];
    seats.forEach(([x, y, dz], i) => {
      const u = (t - GRAND + 0.25 - i * 0.16) / 0.3; if (u <= 0) return;
      const sit = y > 0;
      who(out, cam, t, 1110 + i, elder(i), `e${i}`, [HOME[0] + x, y, z + dz], { mode: sit ? "sit" : "stand", expr: i % 3 ? "smile" : "grin", wave: i % 4 === 1 ? q((t * 1.2) % 1, 12) : undefined }, pop(u) * (sit ? 1 : 1.05), !sit);
    });
    tag(out, t, GRAND + 0.2, "MORE\nGRANDPARENTS", add(HOME, 0, 3.0, -1.2), 2.6, "#fff6d6", GADGETS - 0.3);
    // phone -> radio
    const sw = GADGETS + 0.15, hand: V3 = [HOME[0] + 0.3, 1.1, z + 0.4];
    if (t < sw + 0.1) fxAt(out, "phone", 300, 500, fxPhone, hand, 0.32, 0.53);
    puff(out, t, sw, hand, 0.9, 3);
    if (t > sw) { const s = pop((t - sw) / 0.3); fxAt(out, "radio", 500, 360, fxRadio, add(hand, 0.15, 0.05, 0), 0.75 * s, 0.54 * s); }
    tag(out, t, GADGETS + 0.6, "FEWER GADGETS", add(HOME, 0, 3.0, -1.2), 2.6, "#ffe88a");
  } else if (id === 12) {
    const kid: V3 = [CLASS[0], 0.45, CLASS[2] - 0.38];
    who(out, cam, t, 1200, STUDENT, "kid", kid, { mode: "sit", expr: t > DIFFERENT ? "shock" : t > ATLAS + 0.4 ? "nervous" : "neutral" }, 1, false);
    // classmates
    for (const [i, x, z] of [[1, -2.2, -1.88], [2, 2.2, -1.88], [3, -2.2, 0.92], [4, 2.2, 0.92]] as [number, number, number][]) {
      const o: Outfit = { ...commuter(i + 5), build: "kid" };
      who(out, cam, t, 1200 + i, o, `kc${i}`, [CLASS[0] + x, 0.45, CLASS[2] + z], { mode: "sit", expr: t > DIFFERENT + 0.3 ? "shock" : "neutral" }, 1, false);
    }
    const u = pop((t - ATLAS + 0.3) / 0.4);
    if (u > 0) fxAt(out, "atlasAlt", 800, 520, (p) => fxAtlas(p, altColor, ALT_LATE), [CLASS[0], 0.98, CLASS[2] + 0.42], 0.62 * u, 0.4 * u);
    tag(out, t, DIFFERENT + 0.05, "?!", [CLASS[0] + 0.5, 1.95, CLASS[2] - 0.2], 0.5, "#ffe88a", 55.0);
  }
  void LONGER; void DECADES; void ROCKETS; void ease;
  return out;
};
