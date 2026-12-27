// Who acts in each shot. The game (shots 4, 7, 8) is one function of the take time, so the rewind and the replay are truly the same take.
import * as THREE from "three";
import { Beat, PerformOpts, perform, spring } from "../../../src/engine/perform";
import { CamInfo, Stage, blob, light2D, person, q, setLightName, tier } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { pin } from "../../../src/library/environments/depth";
import { soundRings } from "../../../src/library/environments/impact";
import { BOSS, GUS, IVY, LEO, MAX, MUM, Outfit, Pen, SCIENTIST, TOON } from "../../../src/library/characters/people";
import { fxShout, fxMark } from "../../../src/library/characters/labels";
import { fxTick } from "../../../src/library/characters/animals";
import { coolRex, fxBall, fxScan, fxTape, gorilla, type GorillaOpts } from "../../../src/library/characters/lab";
import { CUT, DOCS, FLIP, FLY, HALL, SCAN, ST, THROW, THUMP, TV, takeAt, type V3 } from "./story";

export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
type Extra = PerformOpts & { sit?: boolean; scale?: number; shadow?: boolean };
type P2 = [number, number];
const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z], mix = (a: V3, b: V3, k: number): V3 => a.map((v, i) => v + (b[i] - v) * k) as V3;

const act = (out: Stage, cam: CamX, t: number, i: number, o: Outfit, key: string, p: V3, beats: Beat[], e: Extra = {}) => {
  const a = perform(t, beats, { i, ...e }), k = e.scale ?? 1; if (e.sit) a.fo.mode = "sit";
  out.places.push({ ...person(cam, { i, o, okey: key }, p[0] + a.x, p[1] + a.y, p[2], { side: false, mirror: false }, a.fo, {}, k), sx: a.sx, sy: a.sy });
  if (e.shadow !== false) blob(out, p[0] + a.x, p[1], p[2], k * Math.max(0.4, 1 - a.y), 1);
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, rot = 0, h = (w * ch) / cw, soft = false) => { if (w > 0.003) out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, rot, soft }); };
const ball = (out: Stage, p: V3, w: number, a: number, kind: "red" | "basket" = "red") => { const s = q(((a % 6.283) + 6.283) % 6.283, 6), big = w < 0.26 ? 4 : 2; fx(out, `ball|${kind}|${s}|${big}`, 200 * big, 200 * big, (g) => { g.g.save(); g.g.scale(big, big); fxBall(g, kind, s); g.g.restore(); }, p, w); };
const shout = (out: Stage, cam: CamX, t: number, t0: number, text: string, u: number, v: number, size: number, fill = "#ffd23a", rot = 0) => { const s = spring(t - t0, 4, 0.42); if (s > 0.02) pin(out, cam, `sh|${text}|${fill}`, 800, 360, (p) => fxShout(p, text, fill), u, v, size * s, rot); };

/** dancing dinosaur. x = middle of the body, dir -1 = walks to screen-left */
const rex = (out: Stage, cam: CamX, t: number, p: V3, s: number, o: { walk?: number; dance?: number; dir?: number; head?: number; roar?: number }) => {
  const d = cam.pos.distanceTo(new THREE.Vector3(p[0], 1, p[2])) / s, [, h, k] = tier(d), D = o.dance ?? 0, b = t / 0.33, dir = (o.dir ?? -1) * (D ? Math.max(-1, Math.min(1, 4 * Math.cos((Math.PI * b) / 2) + (1 - D) * 4)) : 1);
  const oo = { phase: q((t * 1.7) % 1, 24), walk: q(o.walk ?? 0, 10), bob: q(D * 46 * Math.abs(Math.sin(Math.PI * b)), 1), arms: q(Math.max(0.15, D), 10), head: q((o.head ?? 0) + D * 11 * Math.sin(Math.PI * b), 1), roar: q(o.roar ?? 0, 12), expr: "smug" as const, col: "#5fb060", light: q(light2D(cam, dir < 0), 20) };
  const sx = 2.5 * (Math.abs(dir) < 0.12 ? 0.12 * Math.sign(dir || 1) : dir), up = D * 0.1 * Math.abs(Math.sin(Math.PI * b));
  out.places.push({ key: `rex|${JSON.stringify(oo)}`, x: p[0], y: p[1] + up, z: p[2], scale: s, size: [Math.round(1500 * k), h, k], sx, draw: (g) => coolRex(g, oo) });
  blob(out, p[0], p[1], p[2], s * 1.7, 0.9);
};
const ape = (out: Stage, cam: CamX, p: V3, o: GorillaOpts, s = 1) => {
  const [w, h, k] = tier(cam.pos.distanceTo(new THREE.Vector3(p[0], 1, p[2])) / s), r = (v?: P2) => v && ([Math.round(v[0] / 4) * 4, Math.round(v[1] / 4) * 4] as P2), oo: GorillaOpts = { ...o, L: r(o.L), R: r(o.R), bob: Math.round(o.bob ?? 0), tilt: q(o.tilt ?? 0, 2), look: q(o.look ?? 0, 8), step: q(o.step ?? 0, 12), mouth: q(o.mouth ?? 0, 8), light: q(light2D(cam, false), 20) };
  out.places.push({ key: `ape|${JSON.stringify(oo)}`, x: p[0], y: p[1], z: p[2], scale: s, size: [w, h, k], draw: (g) => gorilla(g, oo) }); blob(out, p[0], p[1], p[2], s * 1.5, 1);
};

// ---------------- the game ----------------
const PL: { o: Outfit; key: string; p: V3; hy: number }[] = [
  { o: TOON, key: "toon", p: at(ST, -0.98, 0, 0), hy: 0.74 }, { o: LEO, key: "leo", p: at(ST, 1.2, 0, -0.1), hy: 1.02 }, { o: GUS, key: "gus", p: at(ST, -0.55, 0, -1.35), hy: 1.02 }];
const HOLD: Partial<Beat> = { L: [-0.19, 0.42], R: [0.19, 0.42] };
const LOOK = [[0, 1, 0.5], [-1, 0, -0.5], [-0.8, 0.8, 0]]; // where player i looks when j has the ball
const beatsOf = (i: number): Beat[] => {
  const b: Beat[] = [{ t: 0, expr: i === 0 ? "grin" : "smile", ...(i === 0 ? HOLD : { L: [-0.35, 0.2], R: [0.35, 0.2] }), look: LOOK[i][0] }, { t: 4.65, expr: "smile", lean: i === 1 ? -3 : 3, crouch: 0.15 }];
  if (i === 1) b.push({ t: 3.95, expr: "grin", hop: 0.06, L: "stop", R: "stop" }, { t: 4.4, crouch: 0.2, lean: 4 }); if (i === 2) b.push({ t: 4.1, expr: "smile", L: "stop", R: "stop", hop: 0.05 }, { t: 4.5, crouch: 0.2 }); if (i === 0) b.push({ t: 4.0, head: 6, expr: "smug" }, { t: 4.35, head: -5, hop: 0.04 });
  THROW.forEach((s, k) => {
    const from = k % 3, to = (k + 1) % 3;
    if (i === from) b.push({ t: s - 0.16, L: [-0.22, 0.6], R: [0.22, 0.6], crouch: 0.3, lean: 0, speed: 1.8 }, { t: s - 0.02, L: [-0.42, -0.55], R: [0.42, -0.55], crouch: 0, lean: LOOK[i][to] * 7, look: LOOK[i][to], hop: 0.05, speed: 2, expr: "grin" }, { t: s + 0.36, L: [-0.35, 0.25], R: [0.35, 0.25], crouch: 0.12, lean: 0 });
    else if (i === to) b.push({ t: s + 0.12, L: [-0.34, 0.05], R: [0.34, 0.05], look: LOOK[i][from], expr: "smile", speed: 1.6 }, { t: s + FLY, ...HOLD, hit: 0.1, expr: "grin", speed: 2 });
    else b.push({ t: s + 0.2, look: LOOK[i][to] });
  });
  if (i === 0) b.push({ t: 9.1, expr: "laugh", hop: 0.08 }); else b.push({ t: 9.1, L: "cheer", R: "cheer", hop: 0.07, expr: "laugh" });
  return b.sort((x, y) => x.t - y.t);
};
const BEATS = [0, 1, 2].map(beatsOf);
const handsOf = (i: number): V3 => at(PL[i].p, 0, PL[i].hy, 0.16);
const gameBall = (g: number): V3 => {
  let who = 0; for (let k = 0; k < THROW.length; k++) { const s = THROW[k], u = (g - s) / FLY; if (u < 0) break; const a = handsOf(k % 3), b = handsOf((k + 1) % 3); if (u < 1) { const p = mix(at(a as V3, 0, 0.3, 0), b, u); p[1] += 0.62 * 4 * u * (1 - u) * 0.55; return p; } who = (k + 1) % 3; }
  const wind = THROW.reduce((m, s, k) => (k % 3 === who && g > s - 0.16 && g <= s ? Math.sin((Math.PI * (g - s + 0.16)) / 0.32) : m), 0), b = handsOf(who); return at(b, 0, -0.1 * wind + 0.02 * Math.sin(g * 5), 0);
};
const game = (out: Stage, cam: CamX, g: number) => {
  // the dinosaur: strolls in from the right, dances in the middle of the picture for a second and a half, strolls out. Never hidden on purpose.
  const x = g < 6.3 ? 3.2 - 2.87 * smooth((g - 4.9) / 1.4) : g < 7.9 ? 0.33 : 0.33 - 3.5 * smooth((g - 7.9) / 1.35), D = smooth((g - 6.2) / 0.2) * (1 - smooth((g - 7.8) / 0.2));
  if (g > 4.9 && g < 9.25) rex(out, cam, g, at(ST, x, 0, -2.4), 0.6, { walk: 1 - D, dance: D });
  PL.forEach((p, i) => act(out, cam, g, 60 + i, p.o, p.key, p.p, BEATS[i])); ball(out, gameBall(g), 0.33, g * 5);
};

// ---------------- 1999 ----------------
const white = (o: Outfit): Outfit => ({ ...o, jacket: "#f6f3ec", wear: "zip", scarf: undefined, tie: undefined, dress: undefined, pants: "#5a6a8a" }), black = (o: Outfit): Outfit => ({ ...o, jacket: "#38344a", wear: "zip", scarf: undefined, tie: undefined, dress: undefined, pants: "#2a2838" });
const TEAM: [Outfit, string, number, number][] = [[white(MAX), "wMax", -0.98, 0.35], [white(IVY), "wIvy", 1.0, 0.3], [white(LEO), "wLeo", -0.62, -2.1], [black(BOSS), "bBoss", 0.66, -2.15], [black(MUM), "bMum", -1.2, -1.0], [black(GUS), "bGus", 1.22, -1.05]];
const passes = (out: Stage, cam: CamX, t: number, bounce = false) => {
  const P = 0.8, k = Math.floor(t / P), u = clamp01((t / P - k) / 0.6);
  for (const team of [0, 1]) { const a = team * 3 + (k % 3), b = team * 3 + ((k + 1) % 3), A = at(HALL, TEAM[a][2], 1.15, TEAM[a][3] + 0.16), B = at(HALL, TEAM[b][2], 1.0, TEAM[b][3] + 0.16), p = mix(A, B, u); p[1] += (bounce ? -3.6 : 1.1) * u * (1 - u); ball(out, p, 0.28, t * 6 + team, "basket"); }
  TEAM.forEach(([o, key, x, z], i) => {
    const n = i % 3, b: Beat[] = [{ t: 0, expr: "smile", L: [-0.35, 0.2], R: [0.35, 0.2] }];
    for (let m = k - 3; m <= k + 1; m++) { const f = ((m % 3) + 3) % 3, T = m * P; if (f === n) b.push({ t: T, L: [-0.4, -0.4], R: [0.4, -0.4], hop: 0.04, expr: "grin", speed: 1.8 }, { t: T + 0.35, L: [-0.35, 0.2], R: [0.35, 0.2] }); if ((f + 1) % 3 === n) b.push({ t: T + 0.46, L: [-0.18, 0.36], R: [0.18, 0.36], hit: 0.07, expr: "smile", speed: 1.8 }); }
    act(out, cam, t, 70 + i, o, key, at(HALL, x, 0, z), b.sort((p, r) => p.t - r.t));
  });
};

// ---------------- the acts ----------------
const T5: Beat[] = [{ t: 9.5, expr: "smug", L: "hips", R: [0.2, 0.42] }, { t: 9.62, L: "pointUp", pointL: true, hop: 0.07, expr: "grin", head: 5 }, { t: 10.36, expr: "smug", L: "hips", pointL: false, lean: -5, head: -8, look: 0.4 }, { t: 10.95, expr: "wink", head: 6, lean: 3 }];
const T6: Beat[] = [{ t: 11.4, expr: "smile", L: "hips", R: "hips" }, { t: 11.6, expr: "suspicious", L: "chin", lean: 5, head: 7, look: 0 }, { t: 12.3, lean: 8, R: [0.75, -0.05], pointR: true, expr: "deadpan" }, { t: 13.0, expr: "whistle", L: "shrug", R: "shrug", pointR: false, lean: -3, hop: 0.05, head: -6 }];
const T17: Beat[] = [{ t: 37.0, expr: "suspicious", L: "hips", R: "salute", look: -1, lean: -6, head: -5 }, { t: 37.75, look: 1, lean: 6, head: 6 }, { t: 38.3, R: "shrug", L: "shrug", expr: "deadpan", look: 0, lean: 0 }];
const T18: Beat[] = [{ t: 38.7, expr: "smile_closed", L: "hips", R: "hips", look: -0.8, head: -7 }, { t: 39.35, expr: "nervous", look: 0.4, L: "chest", head: 5 }, { t: 39.95, expr: "neutral", look: 0, L: "hips", hop: 0.04 }];
const T19: Beat[] = [{ t: 40.5, expr: "whistle", L: "hips", R: "hips" }, { t: 40.64, expr: "shock", hop: 0.09, L: "shrug", R: "shrug", speed: 1.6 }, { t: 41.3, R: "pointUp", pointR: true, L: "hips", look: 0.3, head: -8, expr: "neutral" }];
const SEE = [0, 1, 0, 1, 1, 0], CREW: [Outfit, string][] = [[MAX, "max"], [IVY, "ivy"], [LEO, "leo"], [BOSS, "boss"], [MUM, "mum"], [GUS, "gus"]];
const DOC = (i: number): Outfit => ({ ...SCIENTIST, wear: undefined, hair: ["#4a3a4a", "#9aa0aa", "#8a4a2a", "#2a2430", "#d9a441"][i % 5], hairdo: (["part", "bob", "curls", "quiff", "tufts", "part"] as const)[(i * 5 + (i >> 2)) % 6], glasses: i % 3 === 0, moustache: i % 4 === 1 ? "#6a5a5a" : undefined, tie: ["#d0342c", "#2f66b8", "#e0a030"][i % 3], skin: ["#f5c9a0", "#e8b48a", "#c98f63", "#8d5a3c"][(i * 3) % 4] });
const TICK = 500, DOCX = Array.from({ length: 24 }, (_, i) => DOC(i)), YES = new Set([3, 8, 16, 21]); // the 4 who saw it

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  if (id === 1) { // the ball starts on your nose and drops back into the kid's hands
    const u = clamp01(t / 0.5), c = cam.pos, near: V3 = [c.x + cam.fwd.x * 0.5, c.y + cam.fwd.y * 0.5 - 0.03, c.z + cam.fwd.z * 0.5], h = at(ST, 0, 0.74, -0.62), p = mix(near, h, 1 - (1 - u) ** 1.7); p[1] += 0.5 * u * (1 - u);
    act(out, cam, t, 60, TOON, "toon", at(ST, 0, 0, -0.8), [{ t: 0, expr: "smile", L: [-0.45, -0.15], R: [0.45, -0.15] }, { t: 0.46, ...HOLD, hit: 0.14, expr: "grin", speed: 2 }, { t: 0.72, lean: 5, head: 6, expr: "smug" }]); ball(out, p, 0.17 + 0.16 * clamp01(u * 3), t * 7);
  }
  if (id === 2) {
    PL.forEach((p, i) => act(out, cam, t, 60 + i, p.o, p.key, i === 2 ? at(ST, 0.12, 0, -1.5) : i === 1 ? at(ST, 0.95, 0, -0.1) : p.p, i === 0 ? [{ t: 1, expr: "grin", L: "hips", R: [0.44, -0.75] }, { t: 1.5, hop: 0.05 }, { t: 1.95, head: 7, expr: "smile_closed" }] : i === 1 ? [{ t: 1, expr: "smile", L: "hips", R: "hips", look: -0.8 }, { t: 1.35, expr: "laugh", L: "cheer", R: "cheer", hop: 0.07 }, { t: 1.9, L: "stop", R: "stop", crouch: 0.2 }] : [{ t: 1, expr: "neutral", L: "chin", R: "belly", look: -0.6 }, { t: 1.55, expr: "grin", L: "stop", R: "stop", crouch: 0.2, hop: 0.05 }]));
    ball(out, at(PL[0].p, 0.21, 1.31 + 0.03 * Math.abs(Math.sin(t * 9)), 0.1), 0.33, t * 16); // spinning on the finger
  }
  if (id === 3) {
    const u = clamp01((t - 2.48) / 0.72), y = 0.74 + 0.78 * 4 * u * (1 - u);
    act(out, cam, t, 60, TOON, "toon", at(ST, 0, 0, -0.7), [{ t: 2.3, expr: "smile", ...HOLD, look: 0 }, { t: 2.34, crouch: 0.2, speed: 2 }, { t: 2.46, L: [-0.52, -0.62], R: [0.52, -0.62], crouch: 0, expr: "smile", head: -6, speed: 2 }, { t: 3.18, ...HOLD, hit: 0.13, expr: "grin", head: 4, speed: 2 }, { t: 3.5, expr: "smug", lean: 4 }]); ball(out, at(ST, 0, y, -0.52), 0.33, t * 5);
  }
  if (id === 4 || id === 7 || id === 8) game(out, cam, takeAt(id, t));
  if (id === 7) { const k = Math.floor(t * 15) % 6; pin(out, cam, `tape|${k}`, 540, 960, (p) => fxTape(p, k), 0, 0, 1.04); out.fx[out.fx.length - 1].soft = true; pin(out, cam, "rew", 800, 360, (p) => { const g = p.g; g.lineJoin = "round"; for (const x of [250, 470]) { g.beginPath(); g.moveTo(x + 170, 60); g.lineTo(x, 180); g.lineTo(x + 170, 300); g.closePath(); g.strokeStyle = "#1d1420"; g.lineWidth = 44; g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 18; g.stroke(); g.fillStyle = "#ffd23a"; g.fill(); } }, 0, 0.62, 0.34); }
  if (id === 8) { const g = takeAt(id, t), s = clamp01((t - 15.9) / 0.15) * (1 - clamp01((t - 16.75) / 0.12)); if (s > 0) { const n = Math.floor(t * 12) % 6; fx(out, `mk|${n}`, 300, 300, (p) => { const c = p.g; c.lineCap = "round"; for (const [w, k] of [[30, "#1d1420"], [17, "#ffd23a"]] as [number, string][]) { c.beginPath(); c.ellipse(150, 150, 118 + 3 * Math.sin(n * 2), 112, 0.1 * n, 0.3, 6.25); c.lineWidth = w; c.strokeStyle = k; c.stroke(); } }, at(ST, 0.33, 0.86, -2.2), 1.8 * (0.6 + 0.4 * s), 0, 1.6 * (0.6 + 0.4 * s)); } void g; }
  if (id === 5) { act(out, cam, t, 60, TOON, "toon", at(ST, 0, 0, -0.4), T5); ball(out, at(ST, 0.2, 0.68, -0.24), 0.33, 0.4); act(out, cam, t, 61, LEO, "leo", at(ST, 1.25, 0, -2.0), [{ t: 9.5, expr: "laugh", L: "cheer", R: "cheer" }, { t: 10.4, expr: "smile", L: "hips", R: "hips", look: -0.7 }]); act(out, cam, t, 62, GUS, "gus", at(ST, -1.15, 0, -2.2), [{ t: 9.5, expr: "grin", L: "belly", R: "up" }, { t: 10.5, R: "chin", expr: "smile_closed" }]); }
  if (id === 6) { const k = smooth((t - 12.75) / 0.3) * (1 - smooth((t - 13.65) / 0.25)); if (k > 0) rex(out, cam, t, at(ST, 2.5 - 1.2 * k, 0, -1.7), 0.8, { head: -6 + 8 * Math.sin(t * 7), dance: 0 }); act(out, cam, t, 60, TOON, "toon", at(ST, 0, 0, -0.4), T6); }
  if (id === 9) { passes(out, cam, t); shout(out, cam, t, 17.4, "1999", 0, 0.76, 0.5); }
  if (id === 10) { // suit goes on: arms up, look left, look right, zip
    const s = spring(t - 20.95, 3.4, 0.4), L: P2 = [96 + 40 * s, 740 - 330 * s], R: P2 = [504 - 40 * s, 740 - 330 * s];
    ape(out, cam, at(HALL, 0, 0, 0.4), { L: t < 20.95 ? [96, 740] : L, R: t < 20.95 ? [504, 740] : R, look: t < 20.55 ? -0.8 : t < 20.95 ? 0.8 : 0, tilt: t < 20.95 ? 5 * Math.sin((t - 20.1) * 6) : 6 * Math.sin((t - 20.95) * 11), bob: 16 * Math.abs(Math.sin((t - 20.95) * 8)) * (t > 20.95 ? 1 : 0.2), mouth: t > 20.95 ? 0.9 : 0, blink: t % 1.7 < 0.1 });
    act(out, cam, t, 80, white(MAX), "wMax", at(HALL, -1.08, 0, -1.3), [{ t: 20.1, expr: "suspicious", L: "hips", R: "chin", look: 0.8 }, { t: 21.05, expr: "shock", L: "cheek", R: "cheek", hop: 0.08 }]); act(out, cam, t, 81, black(BOSS), "bBoss", at(HALL, 1.08, 0, -1.4), [{ t: 20.1, expr: "deadpan", L: "hips", R: "hips", look: -0.8 }, { t: 21.1, expr: "smug", R: "up", L: "hips" }]); }
  if (id === 11) {
    const w = smooth((t - 22.3) / 0.85), x = 2.9 * (1 - w), th = THUMP.findIndex((a, i) => t < (THUMP[i + 1] ?? 25.55)), on = t > 24.3, n = THUMP.filter((a) => t >= a - 0.06).length, hit = (s: number): P2 => { const l = THUMP.filter((_, i) => i % 2 === s).map((a) => Math.abs(t - a)), d = Math.min(...l), c = on ? smooth(1 - d / 0.13) : 0, u = on ? smooth((t - 24.3) / 0.2) : 0; return [s ? 540 - 150 * c - 20 * u : 60 + 150 * c + 20 * u, 740 - 190 * u + 10 * c]; }; void th;
    passes(out, cam, t, true); ape(out, cam, at(HALL, x, 0, -0.85), { L: hit(0), R: hit(1), step: w < 1 ? Math.sin(t * 13) : 0, bob: on ? 10 * (n % 2) : w < 1 ? 12 * Math.abs(Math.sin(t * 13)) : 0, look: w < 0.95 ? -0.9 : t < 23.5 ? -0.6 : 0, mouth: on ? 0.85 : 0, tilt: w < 1 ? 4 * Math.sin(t * 13) : 0, blink: t > 23.62 && t < 23.72 }, 1.02);
    if (on) for (const a of THUMP) soundRings(out, t, { at: at(HALL, 0, 0.98, -0.7), t0: a, t1: a + 0.01, r: 0.95 });
  }
  if (id === 12) CREW.forEach(([o, k], i) => { const r = i < 3 ? 1 : 0, x = (i % 3 - 1) * 0.86 + (r ? 0 : 0.05), y = r ? 0.98 : 0.36, z = r ? -1.75 : -0.4, s = SEE[i];
    act(out, cam, t, 90 + i, o, k, at(TV, x, y, z), s ? [{ t: T, expr: "neutral", L: "belly", R: "belly" }, { t: 25.85 + 0.09 * i, expr: "terror", R: "point", L: "cheek", pointR: true, hop: 0.12, speed: 1.6 }, { t: 26.8, expr: "panic", R: "head", L: "head", pointR: false }] : [{ t: T, expr: "neutral", L: "belly", R: [0.3, 0.05], pointR: true, look: -0.7 }, { t: 26.1 + 0.07 * i, look: 0.7, R: [0.42, -0.1], head: 4 }, { t: 26.55 + 0.05 * i, look: -0.7, R: [0.3, 0.05], head: -4, expr: "smile_closed" }], { sit: true, shadow: false }); });
  if (id === 13) act(out, cam, t, 93, BOSS, "boss", at(TV, 0.1, 0, 0.5), [{ t: 27.5, expr: "deadpan", L: "hips", R: "hips" }, { t: 27.8, expr: "suspicious", R: "stop", L: "hips", head: -7, lean: -4 }, { t: 28.35, expr: "smug", R: "pointUp", pointR: true, head: 6, look: 0.6 }, { t: 28.75, R: "hips", pointR: false, look: 0, expr: "deadpan" }, { t: 29.35, expr: "whistle", lean: 6 }, { t: 29.62, expr: "terror", L: "head", R: "head", hop: 0.14, lean: -6, speed: 1.8 }]);
  if (id === 14 || id === 16) {
    const gor = id === 14 ? 0.34 + 0.3 * q(smooth((t - 31.7) / 0.6), 6) : 0.64; fx(out, `scan|${gor}`, 1000, 800, (p) => fxScan(p, gor), at(SCAN, 0, 2.14, -2.6), 2.6);
    if (id === 14) act(out, cam, t, 95, DOCX[1], "doc1", at(SCAN, -0.78, 0, -1.3), [{ t: T, expr: "neutral", R: "chin", L: "hips", look: 0.8 }, { t: 30.95, R: [0.85, -0.5], pointR: true, expr: "suspicious", lean: 4, look: 1 }, { t: 31.7, R: "chin", pointR: false, head: 6 }]);
    if (id === 16) { // the gaze: small nodules, then straight onto the gorilla, a rest there, and on to the next nodule
      const G = [[35.3, 0.36, -0.29], [35.62, 0.61, -0.02], [36.32, 0.61, 0.0], [36.6, 0.78, 0.2]]; let i = 0; while (i < G.length - 2 && t > G[i + 1][0]) i++; const a = G[i], b = G[i + 1], u = smooth((t - a[0]) / Math.min(0.24, b[0] - a[0])), gx = a[1] + (b[1] - a[1]) * u, gy = a[2] + (b[2] - a[2]) * u; const n = q(((t * 1.6) % 1), 10);
      fx(out, `gz|${n}`, 300, 300, (p) => fxMark(p, n, "#ff4a3a"), at(SCAN, gx, 2.14 - gy, -2.55), 0.5); }
  }
  if (id === 15) DOCX.forEach((o, i) => { const r = Math.floor(i / 6), yes = YES.has(i), z = 0.35 - r * 0.95 - (r ? 0.25 : 0), at0 = 33.1 + 0.045 * ((i * 7) % 24);
    act(out, cam, t, 100 + i, o, `doc${i}`, at(DOCS, (i % 6 - 2.5) * 0.54 + (r % 2 ? 0.07 : -0.03), r * 0.62, z), yes ? [{ t: T, expr: "neutral" }, { t: 34.15 + 0.06 * (i % 4), expr: "grin", R: "cheer", pointR: true, hop: 0.14 }] : [{ t: T, expr: "neutral" }, { t: at0, expr: i % 2 ? "deadpan" : "sad", L: "shrug", R: "shrug", head: i % 2 ? 7 : -7 }, { t: 34.3, look: i % 2 ? -0.7 : 0.7, L: "hang", R: "hang" }], { scale: 0.86, shadow: r === 0 });
    if (yes) { const s = spring(t - 34.15 - 0.06 * (i % 4), 4, 0.42); if (s > 0.02) fx(out, "tick", TICK, TICK, (p) => fxTick(p), at(DOCS, (i % 6 - 2.5) * 0.54 + (r % 2 ? 0.07 : -0.03) + 0.2, r * 0.62 + 1.72, z + 0.12), 0.42 * s); } });
  if (id === 17) { act(out, cam, t, 60, TOON, "toon", at(ST, -0.62, 0, -0.5), T17); rex(out, cam, t, at(ST, 0.4, 0, -1.7), 0.68, { dance: 1, dir: -1 }); }
  if (id === 18) { rex(out, cam, t, at(ST, 1.42, 0, -0.95), 0.9, { head: -4 + 5 * Math.sin(t * 8), roar: t > 39.2 && t < 39.8 ? 0.6 : 0, dir: -1 }); act(out, cam, t, 60, TOON, "toon", at(ST, 0.02, 0, -0.4), T18); }
  if (id >= 19) {
    rex(out, cam, t, at(ST, 0.62, 0, -2.3), 0.72, { head: -14 * smooth((t - 41.4) / 0.3), dance: id === 20 ? 1 : 0, dir: -1 }); act(out, cam, t, 60, TOON, "toon", at(ST, -0.62, 0, -2.1), id === 19 ? T19 : [{ t: T, expr: "neutral", R: "pointUp", pointR: true, L: "hips", head: -8 }, { t: 43.8, expr: "shock", L: "head", R: "head", pointR: false, hop: 0.12 }]);
  }
  if (id === 20) { const n = t >= FLIP[3] ? 3 : t >= FLIP[2] ? 2 : t >= FLIP[1] ? 1 : 0; if (n) shout(out, cam, t, FLIP[n] - 0.02, ["", "0:01", "0:03", "0:37"][n], 0, 0.74, 0.42, ["#ff8a7a", "#8ac0ff", "#c8a8ff", "#8ae0a0"][n]);
    const u = clamp01((t - 44.35) / 0.42); if (u > 0) { const c = cam.pos, e: V3 = [c.x + cam.fwd.x * 0.5, c.y + cam.fwd.y * 0.5 - 0.03, c.z + cam.fwd.z * 0.5]; ball(out, mix(at(ST, -0.62, 0.9, -1.9), e, u ** 1.8), 0.33 - 0.16 * clamp01(u * 3 - 2), 7 * (t - 44.8)); } }
  return out;
};
