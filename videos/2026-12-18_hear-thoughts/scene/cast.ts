// Who is where per frame: pure function of shot id + time. Thought clouds / speech bubbles carry the jokes.
import { Pen, bodyFront, Expr, FrontOpts, Outfit, townsfolk, commuter, YOU, MUM, DAD, DATE as DATE_O } from "../../../src/library/characters/people";
import { fxThought, fxSpeech, fxBulb, fxWaves, fxHearBadge } from "../../../src/library/characters/bubbles";
import { Stage, CamInfo, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { camAt, FPS, V3, ROOM, BUS, OFFICE, DINE, DATE, STREET, WAKE, BULB, AWKWARD, NOBODY } from "./story";

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const dist = (cam: CamInfo, p: V3) => Math.hypot(cam.pos.x - p[0], cam.pos.y - p[1], cam.pos.z - p[2]);

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], 0, at[2], scale, 1);
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h });

type BKind = "th" | "sp";
/** bubble popping in at t0 (fades out at t1) above a head; w = width in metres, centre placed so the tail ends near `head` */
const bubble = (out: Stage, t: number, kind: BKind, text: string, head: V3, w: number, t0: number, o: { tail?: -1 | 0 | 1; fill?: string; t1?: number; dx?: number; dy?: number; z?: number } = {}) => {
  const u = (t - t0) / 0.28, k = q(pop(u), 30), out1 = o.t1 !== undefined ? Math.max(0, 1 - (t - o.t1) / 0.18) : 1;
  if (u <= 0 || out1 <= 0) return;
  const s = k * Math.min(1, out1) * w;
  const h = w * 0.6875;
  const key = `${kind}|${text}|${o.fill ?? ""}|${o.tail ?? 0}`;
  const draw = (p: Pen) => (kind === "th" ? fxThought(p, text, { tail: o.tail, fill: o.fill }) : fxSpeech(p, text, { tail: o.tail, fill: o.fill }));
  fxAt(out, key, 640, 440, draw, [head[0] + (o.dx ?? 0), head[1] + h * 0.42 * (s / w || 0) + (o.dy ?? 0), head[2] + (o.z ?? 0.3)], s, s * 0.6875);
};

/** "you can hear them" badge pinned to the lower-left of the frame (screen space, via the camera basis) */
const badge = (out: Stage, cam: CamInfo, id: number, t: number, label?: string) => {
  const c = camAt(id, Math.round(t * FPS)), d = 2.0;
  const f = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(f[0], f[1], f[2]);
  const fw = f.map((v) => v / fl), rt = [cam.right.x, cam.right.y, cam.right.z];
  const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const hh2 = d * Math.tan((c.fov * Math.PI) / 360), hw = hh2 * (9 / 16), w = hw * (label ? 1.5 : 1.0), ch = w * (300 / 640);
  const x = -hw + w * 0.5 + hw * 0.06, y = -hh2 * 0.8;
  const pos: V3 = [c.pos[0] + fw[0] * d + rt[0] * x + up[0] * y, c.pos[1] + fw[1] * d + rt[1] * x + up[1] * y, c.pos[2] + fw[2] * d + rt[2] * x + up[2] * y];
  const ph = q((t * 1.4) % 1, 6), ex: Expr = Math.floor(t * 2) % 2 ? "pained" : "nervous";
  fxAt(out, `hear|${ph}|${ex}|${label ?? ""}`, 640, 300, (p) => fxHearBadge(p, (pp) => bodyFront(pp, YOU, { mode: "stand", expr: ex }), ph, label), pos, w, ch);
};

const LOUD = ["Stove?!", "SO\nhungry", "Meeting\nagain...", "Late!!", "Did I\nsend it?", "Coffee", "Nap...", "Taxes\nugh", "WiFi?", "Pizza", "What do\nI wear?", "Is it\nFriday?", "Cat!", "Bills...", "Cringe", "Gym?"];
const CHATTER = ["Hungry", "Late!", "Coffee", "Is that\na pigeon?", "Stove?", "Nap", "WiFi?", "Emails...", "Rain?", "Pizza", "Taxes", "Gym?"];
const WORRY = ["Was that\nweird?!", "Why did I\nsay that?", "Do I\nlook ok?", "Awkward...", "Did they\nhear me?", "Oh no.", "Is my\nfly down?", "Cringe!!"];
const OWN = ["Pizza", "My phone", "Weekend!", "Taxes ugh", "Nap time", "Dinner?", "Football", "New shoes", "Cat videos", "Coffee"];

const OUT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => commuter(i));
const outfitKey = (i: number) => `c${i}`;

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");
  const youHead = add(ROOM, 0, 2.0, -1.95);

  if (id === 1 || id === 8 || id === 11) {
    const sleeping = id === 1 && t < WAKE;
    const expr: Expr = id === 1 ? (sleeping ? "relief" : t < 2.2 ? "shock" : "pained") : id === 8 ? (t >= BULB ? "relief_open" : "shock") : "smile";
    who(out, cam, t, 900, YOU, "you", add(ROOM, 0, 0.62, -2.0), { mode: "sit", expr }, 1, false);
    if (id === 1) {
      // the swarm: every beat of the hook adds more clouds around the sleeper's head
      for (let k = 0; k < 12; k++) {
        const t0 = WAKE + 0.2 + k * 0.17, col = k % 2, row = Math.floor(k / 2);
        const x = (col ? 0.62 : -0.62) + 0.18 * Math.sin(t * 2.3 + k) + (hh(k, 2) - 0.5) * 0.3;
        const y = 2.5 + row * 0.36 + 0.08 * Math.sin(t * 3.1 + k * 1.7);
        bubble(out, t, "th", LOUD[k], add(ROOM, x, y, -1.2 + k * 0.02), 0.85 + 0.15 * hh(k, 4), t0, { tail: col ? -1 : 1, z: 0.4 + k * 0.03 });
      }
      if (t > WAKE) fxAt(out, `wv|${q((t * 1.6) % 1, 8)}`, 400, 400, (p) => fxWaves(p, q((t * 1.6) % 1, 8)), add(ROOM, 0, 1.75, -1.0), 1.9, 1.9);
    } else if (id === 8) {
      const u = (t - BULB) / 0.3;
      if (u > 0) { const k = q(pop(u), 30); fxAt(out, "bulb", 400, 400, (p) => fxBulb(p), add(ROOM, 0.05, 2.65, -1.2), 1.1 * k, 1.1 * k); }
    }
  } else if (id === 2 || id === 9 || id === 10) {
    const rows: [number, number][] = [[-1.1, 1.2], [1.1, 0.3], [-0.8, -1.0], [0.9, -2.2], [-1.2, -3.5], [0.2, -4.6], [-1.0, -6.0], [1.1, -7.2], [0.0, -2.6], [-0.2, 2.6]];
    rows.forEach(([x, z], i) => {
      const at = add(STREET, x, 0, z), look = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
      const awk = id === 9 && t >= AWKWARD, free = id === 10;
      const expr: Expr = awk ? (i % 2 ? "nervous" : "pained") : free ? (i % 3 ? "smile" : "neutral") : id === 2 ? (i % 4 === 0 ? "pained" : "neutral") : "neutral";
      who(out, cam, t, 100 + i, OUT[i % OUT.length], outfitKey(i % OUT.length), at, { expr, look: free || awk ? (look as -1 | 0 | 1) : 0 });
      const d = dist(cam, add(at, 0, 1.9, 0)), w = Math.max(0.8, 0.13 * d), head = add(at, 0, 2.05, 0);
      if (id === 2) { if (i % 2 === 0) bubble(out, t, "th", CHATTER[i % CHATTER.length], head, w, 3.5 + i * 0.28, { tail: x < 0 ? 1 : -1 }); }
      else if (id === 9) bubble(out, t, "th", WORRY[i % WORRY.length], head, w, AWKWARD + 0.05 * i, { tail: x < 0 ? 1 : -1 });
      else bubble(out, t, "th", OWN[i % OWN.length], head, w, NOBODY + 0.12 * i, { tail: x < 0 ? 1 : -1 });
    });
  } else if (id === 3) {
    const P: [number, number, number, number][] = [[-0.8, -1.7, 0, 5.1], [0.8, -1.7, 1, 5.5], [-0.5, 0.4, 3, 7.0], [0.7, 0.4, 4, 7.9]];
    P.forEach(([x, z, i, t0]) => {
      const at = add(BUS, x, 0, z);
      who(out, cam, t, 200 + i, OUT[(i + 4) % OUT.length], outfitKey((i + 4) % OUT.length), at, { expr: "nervous", look: (i % 2 ? 1 : -1) as -1 | 1 });
      const w = 1.25, head = add(at, 0, 2.05 + (z < -1 ? 0.3 : 0), 0);
      bubble(out, t, "th", "Did I leave\nthe stove on?", head, w, 6.9 + (i * 0.4) % 1.6, { tail: (x < 0 ? 1 : -1) as -1 | 1, dx: x * 0.35, dy: z < -1 ? 0.25 : 0 });
    });
  } else if (id === 4) {
    const W: [number, number, number, number, string, number][] = [
      [-0.95, -0.8, 0, 11.16, "I'm so\nhungry", -1], [0.95, -0.8, 1, 13.9, "That meeting\ncould've\nbeen an email", 1],
      [-0.95, -3.2, 2, 12.0, "Is it\nlunch yet?", -1], [0.95, -3.2, 3, 14.9, "Another\nmeeting?!", 1]];
    W.forEach(([x, z, i, t0, txt, side]) => {
      const at = add(OFFICE, x, 0, z);
      who(out, cam, t, 300 + i, OUT[(i + 7) % OUT.length], outfitKey((i + 7) % OUT.length), at, { mode: "sit", y: 0.6, expr: i === 1 || i === 3 ? "stern" : "pained" }, 1, false);
      bubble(out, t, "th", txt, add(OFFICE, x * 0.5, 2.0 + (z < -1 ? 0.8 : 0.1), z), i === 1 ? 1.5 : 1.2, t0, { tail: (x < 0 ? 1 : -1) as -1 | 1 });
    });
  } else if (id === 5) {
    const think = t >= 20.1;
    who(out, cam, t, 400, MUM, "mum", add(DINE, -0.9, 0.45, -1.7), { mode: "sit", expr: think ? "pained" : "smile" }, 1, false);
    who(out, cam, t, 401, DAD, "dad", add(DINE, 1.0, 0.45, -1.7), { mode: "sit", expr: "smile" }, 1, false);
    const head = add(DINE, -0.9, 2.15, -1.7);
    bubble(out, t, "sp", "I love\nthis dish!", head, 1.5, 17.7, { tail: 0, t1: 20.1 });
    bubble(out, t, "th", "Too\nsalty!", head, 1.6, 20.4, { tail: 0, fill: "#ffe3e3" });
  } else if (id === 6) {
    who(out, cam, t, 402, MUM, "mum", add(DINE, -0.9, 0.45, -1.7), { mode: "sit", expr: "smile" }, 1, false);
    who(out, cam, t, 403, DAD, "dad", add(DINE, 1.0, 0.45, -1.7), { mode: "sit", expr: t >= 24.0 ? "grin" : "smile" }, 1, false);
    bubble(out, t, "th", "GOAL!!!\n⚽", add(DINE, 1.0, 2.15, -1.7), 1.7, 24.9, { tail: 0, fill: "#e3ffe8" });
  } else if (id === 7) {
    who(out, cam, t, 500, DATE_O, "date", add(DATE, 0.2, 0.45, -1.6), { mode: "sit", expr: t >= 30.7 ? "nervous" : "smile" }, 1, false);
    const head = add(DATE, 0.2, 2.15, -1.6);
    bubble(out, t, "sp", "I'm having\na great time!", head, 1.7, 28.1, { tail: 0, t1: 30.5 });
    bubble(out, t, "th", "Where's\nthe exit?!", head, 1.7, 30.7, { tail: 0, fill: "#ffe3e3" });
  }
  // the viewer's anchor: YOU hears all of this (badge with a label on the first street shot)
  if ([2, 3, 4, 5, 6, 7, 9, 10].includes(id)) badge(out, cam, id, t, id === 2 && t < 6.8 ? "YOU CAN\nHEAR THEIR\nTHOUGHTS" : undefined);
  return out;
};
