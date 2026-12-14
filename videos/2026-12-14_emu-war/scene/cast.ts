// The Emu War cast by shot: who stands where, in which pose, per frame (pure function of shot id + frame).
// The card machinery (Pool, Actor, Fx, person, blob, lighting of cards) lives in src/engine/cards.ts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxPuff, Outfit, Expr, FrontOpts, SideOpts, FARMER, GUNNER, GUNNER2, MAJOR } from "../../../src/library/characters/people";
import { emuSide, emuFront, rabbit, pigeon, fxTick, fxLetter, fxTally, fxDust, fxDirt, EmuOpts, EmuPose } from "../../../src/library/characters/animals";
import {
  FPS, SHOTS, V3, smooth, clamp01, lin, GUN_A, GUNNER_A, GUN_B, GUNNER_B, FARMER_AT, FARMER_FENCE, LINEUP, CAMP, LOOKOUT, FINAL, HOOK_EMU,
  SCATTER, ROAD_Z, truckX, truckMoving, gunsAt, muzzleOf, FIRE_T, zigX, ZIG_Z, FIRE, HERO, TRAMPLE,
} from "./story";
import { LIGHTS } from "../../../src/engine/look/lights";
import { Stage, setLightName, FxPlace, CamInfo, hh, q, tier, SUN, tmp, LNAME, findSun, light2D, viewOf, LEAD, lidAt, fkey, person, blob } from "../../../src/engine/cards";
export { Pool, Actor, Fx } from "../../../src/engine/cards";
export type { Stage, Place, FxPlace, CamInfo } from "../../../src/engine/cards";
// ---------------- the Emu War cast by shot ----------------
const R = (k: number) => k * LEAD; // (keeps LEAD referenced; reactions land LEAD before their word)

/** an emu card: side view walking along (dx, dz) or a front view when it faces the lens; sized by distance */
type EmuState = { x: number; z: number; dx: number; dz: number; pose: EmuPose; phase?: number; peck?: number; front?: boolean;
  eye?: EmuOpts["eye"]; chew?: number; hat?: boolean; tiltHead?: number; scale?: number; lidT?: number };
const emu = (cam: CamInfo, i: number, t: number, e: EmuState, out: Stage, shadow = true) => {
  const sc = e.scale ?? 0.95 + 0.1 * hh(i, 21);
  const d = cam.pos.distanceTo(tmp.set(e.x, 1.2, e.z)) / sc;
  const [w, h, k] = tier(d);
  const view = viewOf(cam, e.x, e.z, e.dx, e.dz);
  const front = e.front ?? false;
  const mirror = !front && view.mirror;
  const light = light2D(cam, mirror);
  const lid = lidAt(t, i + 300);
  const o: EmuOpts = { pose: e.pose, phase: q(e.phase ?? 0, 12), peck: q(e.peck ?? 0, 10), lid, light, seed: (i % 5) + 1, eye: e.eye, hat: e.hat,
    chew: e.chew };
  const key = `${front ? "EF" : "ES"}|${fkey(o)}|${q(e.tiltHead ?? 0, 4)}`;
  out.places.push({ key, x: e.x, y: 0, z: e.z, scale: sc, mirror, size: [w, h, k],
    draw: (p) => (front ? emuFront(p, { ...o, tiltHead: e.tiltHead }) : emuSide(p, o)) });
  if (shadow) blob(out, e.x, 0, e.z, 1.15 * sc, 0.9);
};
const heading = (a: number): [number, number] => [Math.sin(a), Math.cos(a)];
/** a pecking emu in place: head dips on its own rhythm, chews while up */
const grazer = (cam: CamInfo, i: number, t: number, x: number, z: number, out: Stage, faceA = hh(i, 3) * 6.28, shadow = true) => {
  const cyc = ((t * (0.55 + 0.3 * hh(i, 4)) + hh(i, 5)) % 1);
  const peck = cyc < 0.35 ? Math.sin((cyc / 0.35) * Math.PI) : 0;
  const [dx, dz] = heading(faceA);
  emu(cam, i, t, { x, z, dx, dz, pose: peck > 0.05 ? "peck" : "stand", peck, chew: peck > 0.05 ? undefined : Math.floor(t * 7.5 + i) % 2 }, out, shadow);
};

/** a soldier / farmer card */
const human = (cam: CamInfo, i: number, o: Outfit, okey: string, t: number, at: V3, dx: number, dz: number, fo: FrontOpts, so: SideOpts, forceFront = false, y = 0) => {
  const view = forceFront ? { side: false, mirror: false } : viewOf(cam, at[0], at[2], dx, dz);
  return person(cam, { i, o, okey }, at[0], y, at[2], view, { blink: lidAt(t, i), ...fo }, { blink: lidAt(t, i), ...so });
};
const gunner = (cam: CamInfo, t: number, out: Stage, at: V3, gun: GunLike, i: number, expr: Expr, o = GUNNER, y = 0) => {
  // stands behind the gun, hands on the grip (side: push pose reaching for the grip; front: hands together at it)
  const p = human(cam, i, o, `g${i}`, t, at, -Math.sin(gun.yaw), -Math.cos(gun.yaw), { mode: "stand", expr, prop: "beg", seed: i + 2 },
    { mode: "push", pose: 0.3, expr, seed: i + 2 }, false, y);
  out.places.push(p);
  if (!y) blob(out, at[0], 0, at[2]);
};
type GunLike = { yaw: number };

// background grazers in the wheat (fixed layout, used by several shots)
const FIELD = Array.from({ length: 260 }, (_, i) => ({ x: (hh(i, 31) - 0.5) * 130, z: -5 - hh(i, 32) ** 0.8 * 78 }));
const grazers = (cam: CamInfo, t: number, out: Stage, n: number, near = 0) => {
  for (let i = 0; i < n; i++) {
    const g = FIELD[i];
    if (Math.hypot(g.x - cam.pos.x, g.z - cam.pos.z) < near) continue;
    grazer(cam, 500 + i, t, g.x, g.z, out, hh(i, 33) * 6.28, i < 60);
  }
};

const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, ...extra });
const dust = (out: Stage, t: number, x: number, z: number, n = 4, col = "#d29a6a", size = 2.4) => {
  for (let k = 0; k < n; k++) {
    const u = ((t * 1.6 + k / n) % 1), uq = q(u, 15);
    fxAt(out, `dust${col}${uq}`, 400, 300, (p) => fxDust(p, uq, col), [x - u * 2.2 - k * 0.3, 0.5 + 0.6 * u, z + (hh(k, 8) - 0.5) * 0.8], size * (0.6 + u), size * 0.75 * (0.6 + u), { soft: true });
  }
};
const flash = (out: Stage, t: number, g: { pos: V3; yaw: number; pitch: number; recoil: number }) => {
  if (t < FIRE_T[0] || t >= FIRE_T[1] || Math.floor((t - FIRE_T[0]) * 30 + 1e-6) % 2) return;
  const m = muzzleOf(g), u = q((t * 30) % 1, 4);
  fxAt(out, `burst${u}`, 500, 500, (p) => fxBurst(p, 0.25, "#fff3b0", 9, 30, 210), [m[0], m[1], m[2] - 0.15], 0.9, 0.9, { rot: hh(Math.floor(t * 30), 3) * 3 });
};

// ---------------- shots ----------------
const shot1 = (cam: CamInfo, t: number, out: Stage) => {
  const [ga, gb] = gunsAt(1, t);
  gunner(cam, t, out, GUNNER_A, ga!, 1, t < 1.3 - LEAD ? "stern" : "stern");
  gunner(cam, t, out, GUNNER_B, gb!, 2, "neutral", GUNNER2);
  // the hook emu chewing a stalk, deadpan; a slow blink + head tilt on "And lost"
  const lost = t >= 123 / 30 - LEAD;
  emu(cam, 1, t, { x: HOOK_EMU[0], z: HOOK_EMU[2], dx: 0, dz: 1, pose: "stand", front: true, chew: Math.floor(t * 6) % 2, eye: lost ? "smug" : "lid", tiltHead: lost ? 8 : 0, scale: 1 }, out);
  for (let i = 0; i < 6; i++) grazer(cam, 10 + i, t, HOOK_EMU[0] - 6 + i * 2.6, HOOK_EMU[2] - 6 - hh(i, 2) * 8, out);
  grazers(cam, t, out, 40, 6);
};
const shot2 = (cam: CamInfo, t: number, out: Stage) => {
  const war = t >= 220 / 30 - LEAD;
  out.places.push(human(cam, 20, FARMER, "farmer", t, FARMER_AT, 0, 1, { mode: "stand", expr: war ? "grin" : "smile_closed", prop: "hips", seed: 3 }, {}, true));
  blob(out, FARMER_AT[0], 0, FARMER_AT[2]);
};
// the herd: walking north (-z) from the scrub over the road, then into the wheat
const HERD = Array.from({ length: 90 }, (_, i) => ({ x: (hh(i, 41) - 0.5) * 70, z0: 14 + hh(i, 42) * 70, v: 1.15 + 0.35 * hh(i, 43) }));
const shot3 = (cam: CamInfo, t: number, out: Stage) => {
  if (t < 346 / 30) {
    HERD.forEach((h, i) => {
      const z = h.z0 - h.v * (t - 9.0) * 1.6;
      emu(cam, 100 + i, t, { x: h.x + 0.4 * Math.sin(t + i), z, dx: 0.05, dz: -1, pose: "walk", phase: (t * h.v * 1.1 + hh(i, 44)) % 1 }, out, i < 40);
    });
    return;
  }
  // in the wheat: a big peck on "ate it"
  const ate = 369 / 30 - LEAD;
  for (let i = 0; i < 7; i++) {
    const x = -4.5 + (i - 3) * 1.5 + hh(i, 5) * 0.6, z = -2.1 - (i % 2) * 0.6;
    if (i === 3) {
      const u = clamp01((t - ate) / 0.35), peck = t < ate ? 0 : Math.sin(Math.min(1, u) * Math.PI);
      emu(cam, 150 + i, t, { x, z, dx: 0.3, dz: -1, pose: peck > 0.05 ? "peck" : "stand", peck, chew: peck > 0.05 ? undefined : Math.floor(t * 7.5) % 2 }, out);
    } else grazer(cam, 150 + i, t, x, z, out, Math.PI + (hh(i, 6) - 0.5) * 1.6);
  }
  grazers(cam, t, out, 50, 5);
};
const shot4 = (cam: CamInfo, t: number, out: Stage) => {
  if (t < 436 / 30) {
    // four emus step over the gap as the posts go down
    for (let i = 0; i < 4; i++) {
      const t0 = 12.5 + i * 0.35, z = 3.5 - 1.6 * (t - t0) * 1.3, x = -2.5 + i * 1.6 + hh(i, 7) * 0.5;
      emu(cam, 200 + i, t, { x, z, dx: 0, dz: -1, pose: "walk", phase: (t * 1.4 + i * 0.3) % 1 }, out);
    }
    if (t > TRAMPLE[1] - 0.05 && t < TRAMPLE[1] + 0.5) dust(out, t, 0, -0.6, 3, "#c9a070", 2.0);
    grazers(cam, t, out, 30, 6);
    return;
  }
  // rabbits hop through the gap toward the lens
  for (let i = 0; i < 7; i++) {
    const t0 = 14.55 + i * 0.26, s = t - t0;
    if (s < 0) continue;
    const z = 4.2 - 2.4 * s, x = -1.6 + ((i * 0.9) % 3.2) + 0.2 * Math.sin(i);
    if (z < -2.0) continue;
    const ph = (s * 2.4) % 1;
    out.places.push({ key: `rab|${q(ph, 10)}`, x, y: 0, z, scale: 0.34, mirror: false, yaw: Math.atan2(cam.pos.x - x, cam.pos.z - z),
      draw: (p) => rabbit(p, q(ph, 10)), size: tier(cam.pos.distanceTo(tmp.set(x, 0.3, z)) / 0.34) });
    blob(out, x, 0, z, 0.3, 0.8);
  }
};
const shot5 = (cam: CamInfo, t: number, out: Stage) => {
  const begged = t >= 516 / 30 - LEAD;
  out.places.push(human(cam, 21, FARMER, "farmer", t, FARMER_FENCE, 0, 1, { mode: "stand", expr: begged ? "nervous" : "neutral", prop: begged ? "beg" : "hips", seed: 3, headTilt: begged ? -4 : 0 }, {}, true));
  blob(out, FARMER_FENCE[0], 0, FARMER_FENCE[2]);
  // the letter flies off to the minister on "minister ... machine guns"
  const u = (t - 545 / 30) / 1.0;
  if (u > 0 && u < 1) fxAt(out, "letter", 500, 360, fxLetter, [FARMER_FENCE[0] + 0.4 + 1.4 * u, 1.9 + 1.2 * u, FARMER_FENCE[2] + 1.5 * u], 0.5 * (1 - 0.4 * u), 0.36 * (1 - 0.4 * u), { rot: 0.3 * Math.sin(u * 9) });
  grazers(cam, t, out, 30, 6);
};
const shot6 = (cam: CamInfo, t: number, out: Stage) => {
  if (t < 620 / 30) {
    out.places.push(human(cam, 21, FARMER, "farmer", t, FARMER_FENCE, 0, 1, { mode: "stand", expr: t >= 591 / 30 - LEAD ? "grin" : "nervous", prop: t >= 591 / 30 - LEAD ? "hips" : "beg", seed: 3 }, {}, true));
    blob(out, FARMER_FENCE[0], 0, FARMER_FENCE[2]);
    // the tick pops in (overshoot) on "agreed"
    const u = (t - (591 / 30 - LEAD)) / 0.3;
    if (u > 0) { const k = u < 1 ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : 1; /* ease-out-back: ~10 % overshoot, lands on 1 */ fxAt(out, "tick", 500, 500, fxTick, [FARMER_FENCE[0] + 0.3, 2.35, FARMER_FENCE[2] + 0.35], 0.5 * k, 0.5 * k); }
    grazers(cam, t, out, 30, 6);
    return;
  }
  if (truckMoving(6, t)) dust(out, t, truckX(6, t) - 2.8, ROAD_Z, 5);
};
const shot7 = (cam: CamInfo, t: number, out: Stage) => {
  const sal = t >= 708 / 30 - LEAD;
  out.places.push(human(cam, 30, MAJOR, "major", t, LINEUP.major, 0, 1, { mode: "stand", expr: "stern", prop: sal ? "salute" : null, seed: 5, facing: 0 }, {}, true));
  blob(out, LINEUP.major[0], 0, LINEUP.major[2], 1.1);
  const two = t >= 731 / 30 - LEAD;
  for (const [i, at, o] of [[31, LINEUP.g1, GUNNER], [32, LINEUP.g2, GUNNER2]] as const) {
    out.places.push(human(cam, i, o, `g${i}`, t, at, 0, 1, { mode: "stand", expr: two ? "grin" : "neutral", seed: i, wave: two && i === 32 ? q(Math.sin(t * 9), 30) : undefined }, {}, true));
    blob(out, at[0], 0, at[2]);
  }
  grazers(cam, t, out, 60, 4);
};
const shot8 = (cam: CamInfo, t: number, out: Stage) => {
  const [ga, gb] = gunsAt(8, t);
  const firing = t >= FIRE_T[0] - LEAD;
  if (t < 851 / 30) {
    gunner(cam, t, out, GUNNER_A, ga!, 1, firing ? "laugh" : "stern");
    gunner(cam, t, out, GUNNER_B, gb!, 2, firing ? "grin" : "neutral", GUNNER2);
    flash(out, t, ga!); flash(out, t + 0.033, gb!);
    // rounds kicking dirt among the emus (8 /s)
    for (let k = 0; k < 6; k++) {
      const th = Math.floor(t * 8 - k) / 8, u = (t - th) / 0.6 + 0.12;
      if (th < FIRE_T[0] || th >= FIRE_T[1] || u < 0 || u >= 1) continue;
      const n = Math.floor(th * 8), uq = q(u, 15);
      fxAt(out, `dirt${uq}`, 300, 300, (p) => fxDirt(p, uq), [-7 + hh(n, 27) * 11, 0.7, -8 - hh(n, 28) * 6], 2.4, 2.4);
    }
    // the emus ahead look up when the shooting starts and run
    for (let i = 0; i < 8; i++) {
      const x = -7 + i * 1.6, z0 = -9 - hh(i, 9) * 4, s = t - (FIRE_T[0] + 0.25 + hh(i, 10) * 0.3);
      if (s < 0) grazer(cam, 260 + i, t, x, z0, out);
      else { const a = (i - 3.5) * 0.5 + Math.PI; const [dx, dz] = heading(a); emu(cam, 260 + i, t, { x: x + dx * 7 * s, z: z0 + dz * 7 * s, dx, dz, pose: "run", phase: (t * 2.6 + i * 0.37) % 1 }, out); }
    }
    return;
  }
  // aerial: eight groups burst out of the flock in every direction
  for (let gi = 0; gi < 8; gi++) {
    const a = (gi / 8) * Math.PI * 2 + 0.3 * hh(gi, 11), [dx, dz] = heading(a);
    for (let k = 0; k < 7; k++) {
      const i = 300 + gi * 7 + k, s = Math.max(0, t - (853 / 30 - LEAD) - 0.1 * hh(i, 12));
      const ox = (hh(i, 13) - 0.5) * 2.4, oz = (hh(i, 14) - 0.5) * 2.4, sp = 2.6 + 0.8 * hh(i, 15);
      const x = SCATTER[0] + dx * (2.5 + sp * s) + ox - dz * k * 0.0, z = SCATTER[2] + dz * (2.5 + sp * s) + oz;
      if (s <= 0) grazer(cam, i, t, x, z, out);
      else emu(cam, i, t, { x, z, dx, dz, pose: "run", phase: (t * 2.6 + hh(i, 16)) % 1 }, out);
    }
  }
};
const shot9 = (cam: CamInfo, t: number, out: Stage) => {
  const watching = t >= 1012 / 30 - LEAD;
  emu(cam, 400, t, { x: LOOKOUT[0], z: LOOKOUT[2], dx: -1, dz: 0.3, pose: "stand", phase: 0, front: watching, eye: watching ? "smug" : "lid", scale: 1.08 }, out);
  for (let i = 0; i < 6; i++) grazer(cam, 401 + i, t, LOOKOUT[0] - 2.0 - (i % 3) * 1.2 + hh(i, 2) * 0.4, LOOKOUT[2] - 0.4 - Math.floor(i / 3) * 1.3, out, 4.4 + hh(i, 3));
  grazers(cam, t, out, 40, 8);
};
const shot10 = (cam: CamInfo, t: number, out: Stage) => {
  const [ga] = gunsAt(10, t);
  gunner(cam, t, out, GUNNER_A, ga!, 1, "nervous");
  if ((t * 8 + 0.4) % 1 < 0.267) { // one flash frame per round (8 /s), in step with the sound
    const m = muzzleOf(ga!); fxAt(out, "burst10", 500, 500, (p) => fxBurst(p, 0.25, "#fff3b0", 9, 30, 210), [m[0], m[1], m[2] - 0.15], 0.8, 0.8);
  }
  // the target zig-zags; the dirt kicks up where it just was
  const x = zigX(t), vx = Math.cos((t - 35.7) * 3.1);
  emu(cam, 420, t, { x, z: ZIG_Z, dx: vx > 0 ? 1 : -1, dz: 0.15, pose: "run", phase: (t * 2.8) % 1, scale: 1.05 }, out);
  for (let k = 0; k < 6; k++) {
    const th = Math.floor(t * 8 - k) / 8, u = (t - th) / 0.6;
    if (u < 0 || u >= 1) continue;
    const px = zigX(th - 0.3) + (hh(Math.floor(th * 8), 17) - 0.5) * 1.2, uq = q(u, 15);
    fxAt(out, `dirt${uq}`, 300, 300, (p) => fxDirt(p, uq), [px, 0.8, ZIG_Z + 0.8], 2.4, 2.4);
  }
};
const truckRider = (cam: CamInfo, t: number, out: Stage, id: number, expr: Expr) => {
  const ax = truckX(id, t), bob = truckMoving(id, t) ? 0.035 * Math.abs(Math.sin(t * 9.0)) : 0;
  out.places.push(human(cam, 50, GUNNER, "rider", t, [ax - 1.0, 0, ROAD_Z - 0.2], 0, -1, { mode: "stand", expr, seed: 6 }, { mode: "push", pose: 0.2, expr, seed: 6 }, false, 0.85 + bob));
};
const shot11 = (cam: CamInfo, t: number, out: Stage) => {
  truckRider(cam, t, out, 11, t >= 1184 / 30 - LEAD ? "grin" : "smile");
  dust(out, t, truckX(11, t) - 2.8, ROAD_Z, 5);
};
const shot12 = (cam: CamInfo, t: number, out: Stage) => {
  const passed = t >= 1276 / 30 - LEAD;
  truckRider(cam, t, out, 12, passed ? "shock" : "grin");
  dust(out, t, truckX(12, t) - 2.8, ROAD_Z, 5);
  // six emus come from behind on the stubble strip and overtake at ~11 m/s
  for (let i = 0; i < 6; i++) {
    const x = truckX(12, t) + 2 + 6.3 * (t - 1276 / 30) - i * 1.9 - hh(i, 18) * 1.2, z = 2.2 + (i % 3) * 0.9;
    emu(cam, 440 + i, t, { x, z, dx: 1, dz: 0, pose: "run", phase: (t * 3.1 + hh(i, 19)) % 1, eye: "smug" }, out);
    if (passed) dust(out, t + i * 0.2, x - 1, z, 2, "#d9b98a", 1.6);
  }
  grazers(cam, t, out, 40, 6);
};
const shot13 = (cam: CamInfo, t: number, out: Stage) => {
  // pigeons on the road ahead of the fire engine: every bird turns around on its own beat
  const fx = FIRE[0] - 7 + 3.2 * Math.max(0, t - 43.7);
  for (let i = 0; i < 12; i++) {
    const per = 0.55 + 0.35 * hh(i, 20), seg = Math.floor((t + hh(i, 21) * per) / per), dir = seg % 2 ? 1 : -1;
    const u = ((t + hh(i, 21) * per) % per) / per;
    const x = fx + 4 + (hh(i, 22)) * 5 + dir * 1.4 * (u - 0.5) + 1.2 * Math.sin(seg * 1.7 + i), z = ROAD_Z + (hh(i, 23) - 0.5) * 4.5 + 0.8 * Math.cos(seg * 2.3 + i);
    const ph = (t * 4 + i * 0.3) % 1;
    const mir = dir * cam.right.x < 0;
    out.places.push({ key: `pig|${q(ph, 8)}`, x, y: 0, z, scale: 0.17, mirror: mir, draw: (p) => pigeon(p, q(ph, 8)), size: tier(cam.pos.distanceTo(tmp.set(x, 0.2, z)) / 0.17) });
  }
  dust(out, t, fx - 2.8, ROAD_Z, 4, "#e0a070");
};
const shot14 = (cam: CamInfo, t: number, out: Stage) => {
  if (t < 1467 / 30) {
    out.places.push(human(cam, 30, MAJOR, "major", t, [CAMP[0], 0, CAMP[2] + 0.95], 0, -1, { mode: "stand", expr: "stern", prop: "notebook", seed: 5, headTilt: 6 * Math.sin(t * 5) }, {}, true));
    return;
  }
  // the emu walks through the bullets toward the lens, unbothered; stops on "tanks"
  const stop = 1551 / 30 - LEAD, s = Math.min(t, stop) - 1467 / 30;
  const x = HERO[0] + 2.6 - 1.0 * s;
  emu(cam, 460, t, t < stop ? { x, z: HERO[2], dx: -1, dz: 0.25, pose: "walk", phase: (s * 0.65) % 1, eye: "lid", scale: 1.06 } : { x, z: HERO[2], dx: -1, dz: 0, pose: "stand", front: true, eye: "smug", tiltHead: -6, scale: 1.06 }, out);
  if (t < stop + 0.2) for (let k = 0; k < 5; k++) {
    const th = Math.floor(t * 7 - k) / 7, u = (t - th) / 0.6;
    if (u < 0 || u >= 1) continue;
    const n = Math.floor(th * 7), px = x + (hh(n, 24) - 0.5) * 2.4, pz = HERO[2] + (hh(n, 25) - 0.5) * 1.8, uq = q(u, 15);
    fxAt(out, `dirt${uq}`, 300, 300, (p) => fxDirt(p, uq), [px, 0.55, pz], 1.6, 1.6);
  }
};
const shot15 = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 4; i++) {
    const x = 9.0 + i * 2.0 + hh(i, 26) * 0.5, z = 2.2 + (i % 2) * 0.9;
    emu(cam, 470 + i, t, { x, z, dx: 1, dz: 0.5, pose: "look", phase: 0.5, eye: "smug" }, out);
  }
  if (truckMoving(15, t)) dust(out, t, truckX(15, t) - 2.8, ROAD_Z, 4, "#e0a070");
};
const shot16 = (cam: CamInfo, t: number, out: Stage) => {
  if (t < 1696 / 30) {
    out.places.push(human(cam, 30, MAJOR, "major", t, [CAMP[0], 0, CAMP[2] + 0.95], 0, -1, { mode: "stand", expr: "smile", prop: "notebook", seed: 5 }, {}, true));
    const n = Math.round(lin([[1648 / 30, 3], [1690 / 30, 64]], t));
    fxAt(out, `tally${n}`, 600, 760, (p) => fxTally(p, n), [CAMP[0], 1.02, CAMP[2] + 0.55], 0.36, 0.46);
    return;
  }
  grazers(cam, t, out, 260, 0);
};
const shot17 = (cam: CamInfo, t: number, out: Stage) => {
  const rem = t >= 1873 / 30 - LEAD, birds = t >= 1906 / 30 - LEAD;
  emu(cam, 480, t, { x: FINAL[0], z: FINAL[2], dx: 0, dz: 1, pose: "stand", front: true, hat: true, chew: Math.floor(t * 6) % 2, eye: rem ? "smug" : "lid", tiltHead: birds ? -7 : rem ? 4 : 0, scale: 1 }, out);
  grazers(cam, t, out, 260, 3);
};

const SHOT_FN: Record<number, (cam: CamInfo, t: number, out: Stage) => void> = {
  1: shot1, 2: shot2, 3: shot3, 4: shot4, 5: shot5, 6: shot6, 7: shot7, 8: shot8, 9: shot9, 10: shot10, 11: shot11, 12: shot12,
  13: shot13, 14: shot14, 15: shot15, 16: shot16, 17: shot17,
};
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName(SHOTS[id - 1].light);
  findSun(cam, SUN);
  SHOT_FN[id](cam, t, out);
  void R; void fxPuff; void bodyFront; void bodySide; void smooth; void GUN_A; void GUN_B;
  return out;
};
export { FPS };
