// Who acts in each shot. MAX = swears his fingers don't touch, LEO = the friend who bet against him, TOON = holds the money.
import { Beat, lipsync, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, glide, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { GRANDMA, GUS, IVY, LEO, MAX, TOON, type Pen } from "../../../src/library/characters/people";
import { type ActOpts, type CamX, act, add, card, shout } from "../../../src/library/characters/watches";
import { type Mood, fxAtomFace, fxBill, fxBrain, fxCloudlet, fxFingers, fxPalm, fxTips } from "../../../src/library/characters/tiny";
import { ATOM, BET, BUMP, CALLS, CUT, DIVE, EDGE, FIVE, HUG, KISS, KITCHEN, NO, OFFICE, PAYS, RANGE, REFUSE, ROOM, SHOVE, SLAP, STREET, type V3, diveZ } from "./story";
import words from "../voice/words.json";
export type { CamX };

const BLUE = "70,190,255", PINK = "255,96,176", TIP_L: [number, number] = [-0.44, 0.24], TIP_R: [number, number] = [0.44, 0.24];
/** an atom: fuzzy cloud + face. sq 0..1 squeezed from the side */
const atom = (out: Stage, t: number, p: V3, r: number, rgb: string, mood: Mood, look = 0, sq = 0, rot = 0) => {
  const v = (Math.floor(t * 7.5) + (rgb === BLUE ? 0 : 3)) % 6, w = 2 * r * (1 - 0.3 * sq), h = 2 * r * (1 + 0.24 * sq);
  out.fx.push({ key: `cl|${rgb}|${v}`, cw: 600, ch: 600, draw: (q) => fxCloudlet(q, rgb, v), x: p[0], y: p[1], z: p[2], w, h, rot, soft: true });
  const L = Math.round(look * 4) / 4; out.fx.push({ key: `af|${mood}|${L}`, cw: 400, ch: 300, draw: (q) => fxAtomFace(q, mood, L), x: p[0], y: p[1], z: p[2] + 0.06, w: 0.92 * r * (1 - 0.2 * sq), h: 0.69 * r * (1 + 0.1 * sq), rot });
};
const tips = (out: Stage, cam: CamX, press: number, nerve: number, size: number) => { const P = Math.round(press * 16) / 16, N = Math.round(nerve * 11) / 11; pin(out, cam, `tips|${P}|${N}`, 2000, 1100, (q) => fxTips(q, P, N), 0, 0.12, size); };

/** jagged star of an impact, u 0..1 */
const pow = (out: Stage, u: number, p: V3, w: number, c: string) => { if (u > 0 && u < 1) card(out, `pow|${c}`, 500, 500, (q) => { const g = q.g; for (const [m, f] of [[1, c], [0.55, "#ffffff"]] as const) { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * 0.2618, r = (i % 2 ? 120 : i % 4 ? 190 : 235) * m; g.lineTo(250 + r * Math.cos(a), 250 + r * Math.sin(a)); } g.closePath(); g.fillStyle = f; g.fill(); if (m === 1) { g.strokeStyle = "#1a1230"; g.lineWidth = 15; g.lineJoin = "round"; g.stroke(); } } }, p, w * Math.min(1, u * 5) * (u > 0.7 ? (1 - u) / 0.3 : 1), 0.25); };

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }, T = CUT[id - 1]; setLightName("day");
  const max = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 31, MAX, "max", p, b, e);
  const leo = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 70, LEO, "leo", p, b, e);
  const toon = (p: V3, b: Beat[], e: ActOpts = {}) => act(out, cam, t, 10, TOON, "toon", p, b, e);
  const bill = (p: V3, w = 0.34, rot = 0) => card(out, "bill", 440, 230, fxBill, p, w, rot);
  /** his two fists, tip to tip, in front of the chest of somebody standing at p */
  const press = (p: V3, k: number) => { const q = Math.round(k * 8) / 8; card(out, `fing|${q}`, 1000, 600, (g: Pen) => fxFingers(g, q), add(p, 0, 1.065, 0.12), 0.72); };
  if (id === 1) {
    leo(add(ROOM, 0.52, 0, -1.25), [{ t: 0, expr: "suspicious", L: "hips", R: "chin", look: -0.9 }, { t: 1.5, expr: "smug" }]);
    const A = add(ROOM, -0.14, 0, -0.5); max(A, [{ t: 0, expr: "pained", L: TIP_L, R: TIP_R, crouch: 0.06 }, { t: 0.74, lean: 3, speed: 1.6 }, { t: 1.77, expr: "angry", lean: -3, speed: 1.5 }], { stare: true }); press(A, 0.5 + 0.5 * smooth(t / 0.6));
  }
  if (id === 2) {
    leo(add(ROOM, 0.62, 0, -1.0), [{ t: T, expr: "suspicious", L: "hips", R: "hips", look: -0.8 }, { t: 4.55, expr: "laugh", R: "belly", speed: 1.5 }]);
    max(add(ROOM, -0.62, 0, -1.0), [{ t: T, expr: "grin", L: "hips", R: "hips", look: 0.8 }, { t: BET, expr: "smug", R: "pointUp", pointR: true, speed: 1.6 }, { t: 4.74, expr: "stern", R: "stop" }]);
    const k = spring(t - BET, 3.2, 0.5); toon(add(ROOM, 0, 0, -0.55), [{ t: T, expr: "smile", L: "hips", R: "hips" }, { t: BET, expr: "shock", L: "chest", R: [0.45, -0.75], hop: 0.07, speed: 1.7 }, { t: 4.74, expr: "suspicious", look: -0.8 }]); if (t > BET) bill(add(ROOM, 0.24, 1.0 + 0.24 * k, -0.42), 0.4 * clamp01(k), 0.08);
  }
  if (id === 3) { max(add(ROOM, -0.55, 0, -1.3), [{ t: T, expr: "deadpan", L: TIP_L, R: TIP_R, look: 0.8 }]); press(add(ROOM, -0.55, 0, -1.3), 0.6);
    leo(add(ROOM, 0.45, 0, -0.75), [{ t: T, expr: "smug", L: "hips", R: "hips" }, { t: 6.6, expr: "laugh", L: "belly", R: "up", hop: 0.06, speed: 1.5 }, { t: 7.37, expr: "grin", L: "cheer", R: "cheer", speed: 1.4 }]); }
  if (id === 4) { tips(out, cam, 0.3, 0, 1.5 + 1.0 * glide((t - T) / 1.5)); }
  if (id === 5) {
    max(add(RANGE, -0.55, 0, -0.3), [{ t: T, expr: "grin", L: "hips", R: "hips", look: 0.3 }, { t: 10.42, expr: "shock", look: 0, speed: 1.4 }, { t: 11.35, expr: "grin", L: "cheer", R: "cheer", hop: 0.08, speed: 1.5 }]);
    leo(add(RANGE, 0.55, 0, -0.5), [{ t: T, expr: "suspicious", L: "hips", R: "chin" }, { t: 11.0, expr: "shock", L: "head", R: "head", speed: 1.5 }]);
  }
  if (id === 6) { // the peak on the right meets its twin, the one on the left does not
    const u = spring(t - 12.75, 3, 0.55); max(add(RANGE, -0.1, 0, -0.9), [{ t: T, expr: "smile", L: "hips", R: "hips", look: -0.6 }, { t: 12.7, expr: "smug", L: [-0.8, -0.6], pointL: true, speed: 1.6 }]);
    for (const k of [-1, 1]) card(out, `gap${k}`, 200, 200, (p) => { const g = p.g; g.beginPath(); g.moveTo(100, 20); g.lineTo(176, 110); g.lineTo(124, 110); g.lineTo(124, 184); g.lineTo(76, 184); g.lineTo(76, 110); g.lineTo(24, 110); g.closePath(); g.fillStyle = "#5df0ff"; g.fill(); g.strokeStyle = "#1a1230"; g.lineWidth = 15; g.lineJoin = "round"; g.stroke(); }, add(RANGE, -0.98, 1.95 + k * 0.23, -2.6), 0.36 * u, k > 0 ? 0 : Math.PI);
    pow(out, (t - 13.14) / 0.5, add(RANGE, 0.98, 2.62, -2.2), 0.7, "#ffd23a");
  }
  if (id === 7) {
    max(add(RANGE, -0.5, 0, -0.6), [{ t: T, expr: "smug", L: "hips", R: "hips", look: 0.8 }, { t: 14.9, expr: "deadpan" }]);
    leo(add(RANGE, 0.4, 0, -0.3), [{ t: T, expr: "suspicious", L: "hips", R: "hips", look: 0.5 }, { t: 14.1, expr: "grin", R: "pointUp", pointR: true, look: -0.5, hop: 0.05, speed: 1.6 }, { t: 14.9, expr: "smug", R: "hips" }], { talk: lipsync(words, 13.9, 14.7) });
  }
  if (id === 8) { // they fall in front of the lens, all the way down
    const z = diveZ(t), end = smooth((t - 18.7) / 0.9), P = (x: number, y: number): V3 => add(DIVE, x, y, z - 7.2), e: ActOpts = { shadow: false, scale: 0.9 };
    max(P(-0.72, -0.55 - 0.9 * end), [{ t: T, expr: "laugh", L: "cheer", R: "cheer" }, { t: 17.1, expr: "grin", L: "out", R: "out" }, { t: 18.7, expr: "shock", L: "chest", R: "chin", look: 0 }], { ...e, roll: 0.3 - 0.3 * end });
    leo(P(0.75, -1.15 - 0.3 * end), [{ t: T, expr: "panic", L: "up", R: "up" }, { t: 17.1, expr: "terror", L: "cheer", R: "cheer" }, { t: 18.9, expr: "shock", L: "hug", R: "hug", look: 0 }], { ...e, roll: -0.38 + 0.38 * end });
    if (t > 17.6) { const g = smooth((t - 18.2) / 1); atom(out, t, add(DIVE, -1.2, 1.9, -88), 1.3 * g, BLUE, "calm", 0.6); atom(out, t, add(DIVE, 1.2, 1.9, -88), 1.3 * g, PINK, "calm", -0.6); }
  }
  if (id === 9) { atom(out, t, add(ATOM, -0.75, 1.85, -1.9), 0.62, BLUE, "calm", 0.5); atom(out, t, add(ATOM, 0.85, 1.85, -1.9), 0.62, PINK, "smug", -0.5);
    max(add(ATOM, 0, 0, 0.1), [{ t: T, expr: "smile", L: "hips", R: "hips" }, { t: 20.87, expr: "smug", R: "pointUp", pointR: true, speed: 1.6 }]); }
  if (id === 10) {
    atom(out, t, add(ATOM, 0, 1.5, -0.6), 0.92, BLUE, t < 22.2 ? "calm" : "smug", t < EDGE ? 0 : -0.5); // the dashed edge is drawn, then it pops
    const k = clamp01((t - 21.85) / 0.5), q = Math.round(k * 20) / 20, gone = (t - EDGE) / 0.45; if (gone < 1) card(out, `ring|${q}`, 700, 700, (p) => { const g = p.g; g.setLineDash([70, 42]); g.lineCap = "round"; for (const [w, c] of [[34, "#1a1230"], [18, "#fff27a"]] as const) { g.beginPath(); g.arc(350, 350, 310, -1.57, -1.57 + 6.28 * q); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.setLineDash([]); }, add(ATOM, 0, 1.5, -0.5), 1.75 * (1 + 0.5 * Math.max(0, gone)) * (gone > 0 ? Math.max(0.001, 1) : 1), 0, true);
    if (t > EDGE) for (let i = 0; i < 10; i++) { const a = i * 0.628, d = 0.9 + 1.5 * (t - EDGE); if (t - EDGE < 0.5) card(out, "shard", 120, 60, (p) => { const g = p.g; g.beginPath(); g.roundRect(10, 12, 100, 36, 18); g.fillStyle = "#fff27a"; g.fill(); g.strokeStyle = "#1a1230"; g.lineWidth = 9; g.stroke(); }, add(ATOM, d * Math.cos(a), 1.5 + d * Math.sin(a), -0.4), 0.2 * (1 - (t - EDGE) / 0.5), a + 1.57); }
    const e = { scale: 0.6 }; max(add(ATOM, -0.52, 0, 0.1), [{ t: T, expr: "smile", L: "hips", R: "up", look: 0.4 }, { t: EDGE, expr: "smug", R: "shrug", L: "shrug", speed: 1.6 }, { t: 24.08, expr: "grin", R: "up", L: "hips" }], e);
    leo(add(ATOM, 0.52, 0, 0.1), [{ t: T, expr: "suspicious", L: "hips", R: "chin", look: -0.4 }, { t: EDGE + 0.1, expr: "shock", L: "head", R: "head", speed: 1.5 }, { t: 24.43, expr: "suspicious", R: "think", L: "hips" }], e);
  }
  if (id === 11) { // he runs at the atom and comes out on the other side
    const u = clamp01((t - BUMP + 0.3) / 0.6), x = 0.72 - 1.42 * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
    leo(add(ATOM, x, 0, -0.35), [{ t: T, expr: "mean", L: "chest", R: "chest", look: -0.9 }, { t: BUMP - 0.3, expr: "angry", lean: -13, L: [-0.8, 0.1], R: [-0.1, 0.1], speed: 1.8 }, { t: BUMP + 0.32, expr: "dazed", lean: 0, L: "shrug", R: "shrug", look: 0, speed: 1.4 }], { walk: u > 0 && u < 1 ? 7 : 0, scale: 0.9 });
    atom(out, t, add(ATOM, -0.2 + 0.58 * smooth((t - BUMP + 0.1) / 0.5), 1.15, 0.05), 0.74, BLUE, t < BUMP - 0.1 ? "calm" : "smug", t < BUMP ? 0.6 : -0.7);
  }
  if (id === 12 || id === 13) {
    const c = glide((t - 27.55) / 1.1), strain = smooth((t - 28.7) / 0.7), off = spring(t - SHOVE, 2.4, 0.6), fly = Math.max(0, t - SHOVE);
    const s = id === 13 && off > 0 ? 1 - off : strain, ax = 0.82 - 0.36 * c - 0.14 * strain + 0.5 * off, m: Mood = t < 28.4 ? "calm" : t < REFUSE ? "strain" : t < SHOVE - 0.15 ? "grumpy" : "shout";
    for (const k of [-1, 1]) {
      atom(out, t, add(ATOM, k * ax, 1.05, -0.4), 0.6, k < 0 ? BLUE : PINK, m, -k * 0.8, clamp01(s));
      const th = -k * 4.6 * fly, px = fly > 0 ? 0.8 + 0.1 * fly + k * 0.72 * Math.sin(th) : ax + 0.5 - 0.06 * s, y = fly > 0 ? 0.72 * (1 - Math.cos(th)) + 2.7 * fly - 1.3 * fly * fly : 0, who = k < 0 ? max : leo, hands: Partial<Beat> = k < 0 ? { L: [0.35, 0.25], R: [0.85, 0.2] } : { L: [-0.85, 0.2], R: [-0.35, 0.25] };
      who(add(ATOM, k * px, y, -0.3), [{ t: 27, expr: k < 0 ? "smile" : "suspicious", ...hands, look: -k * 0.8, lean: -k * 5 }, { t: 28.1, expr: "stern", lean: -k * 10 }, { t: 29.08, expr: "pained", lean: -k * 15, crouch: 0.2 }, { t: 30.3, expr: "angry" }, { t: SHOVE, expr: "terror", L: "cheer", R: "cheer", lean: 0, crouch: 0, speed: 1.8 }], { scale: 0.72, roll: th, shadow: fly <= 0, walk: t > 27.5 && t < 28.6 ? 3 : 0 });
    }
    pow(out, (t - SHOVE) / 0.4, add(ATOM, 0, 1.05, -0.5), 1.7, "#fff27a");
  }
  if (id === 14) { tips(out, cam, 0.15 + 0.85 * clamp01(spring(t - 33.03, 3, 0.6)), clamp01((t - 33.5) / 0.5), 1.95); }
  if (id === 15) {
    const say = t > CALLS && t < CALLS + 0.45, o = say ? 1 : 0, k = spring(t - T + 0.1, 3, 0.55), hop = t > CALLS ? 0.1 * Math.max(0, Math.sin((Math.PI * (t - CALLS)) / 0.22)) * (t < CALLS + 0.22 ? 1 : 0) : 0;
    card(out, `brain|${o}|${t > CALLS}`, 800, 800, (p) => fxBrain(p, o, t > CALLS), add(OFFICE, 0, 0.66 + hop, -0.7), 1.36 * (0.9 + 0.1 * k)); shout(out, cam, t, CALLS, "TOUCH!", 0, 0.66, 0.84, "#ffd23a", -0.05);
  }
  if (id === 16) { act(out, cam, t, 24, GUS, "gus", add(STREET, 0.2, 0, -1.08), [{ t: T, expr: "grin", L: "out", R: "out" }, { t: HUG, expr: "relief", L: [-0.42, 0.3], R: "hug", lean: -4, speed: 1.6 }]);
    act(out, cam, t, 45, IVY, "ivy", add(STREET, -0.6 + 0.42 * smooth((t - T - 0.25) / 0.4), 0, -0.92), [{ t: T, expr: "laugh", L: "cheer", R: "cheer" }, { t: HUG, expr: "grin", L: "hips", R: [0.85, 0.22], lean: 9, speed: 1.6 }]); }
  if (id === 17) { const h = { t: FIVE - 0.08, speed: 2 };
    max(add(ROOM, -0.4, 0, -0.9), [{ t: T, expr: "grin", L: "hips", R: "hang", look: 0.7 }, { ...h, expr: "laugh", R: [0.72, -0.62], hop: 0.06 }]); leo(add(ROOM, 0.4, 0, -0.9), [{ t: T, expr: "grin", R: "hips", L: "hang", look: -0.7 }, { ...h, expr: "laugh", L: [-0.72, -0.62], hop: 0.06 }]);
    pow(out, (t - FIVE - 0.03) / 0.35, add(ROOM, 0, 1.68, -0.98), 0.62, "#ffd23a"); }
  if (id === 18) { const k = smooth((t - KISS + 0.25) / 0.25);
    toon(add(KITCHEN, -0.2, 0, -0.5), [{ t: T, expr: "smile", L: "hips", R: "hips", look: 0.5 }, { t: KISS, expr: "pained", L: "stop", R: "chest", lean: -7, speed: 1.6 }, { t: 39.1, expr: "nervous" }]);
    act(out, cam, t, 62, GRANDMA, "gran", add(KITCHEN, 0.55 - 0.16 * k, 0, -0.68), [{ t: T, expr: "grin", L: "out", R: "out", look: -0.6 }, { t: KISS - 0.1, expr: "whistle", L: [-0.55, 0.3], R: "chest", lean: -13, crouch: 0.35, speed: 1.5 }, { t: 39.15, expr: "grin", lean: -5 }]);
    for (let i = 0; i < 3; i++) { const u = (t - KISS - 0.08 - i * 0.14) / 0.9; if (u > 0 && u < 1) card(out, "heart", 200, 180, (p) => { const g = p.g; g.beginPath(); g.moveTo(100, 165); g.bezierCurveTo(-30, 80, 30, -10, 100, 45); g.bezierCurveTo(170, -10, 230, 80, 100, 165); g.fillStyle = "#ff5a7a"; g.fill(); g.strokeStyle = "#1a1230"; g.lineWidth = 13; g.stroke(); }, add(KITCHEN, 0.05 + 0.16 * (i - 1), 1.6 + 0.5 * u, -0.3), 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.1)), 0.2 * (i - 1)); } }
  if (id === 19) { const n = t >= NO, j = n ? 0.1 * spring(t - NO, 4, 0.4) : 0; atom(out, t, add(ATOM, -0.44 - j, 1.25, -0.4), 0.58, BLUE, n ? "shout" : "grumpy", 0.1, n ? 0 : 0.35); atom(out, t, add(ATOM, 0.44 + j, 1.25, -0.42), 0.58, PINK, n ? "shout" : "grumpy", -0.1, n ? 0 : 0.35); shout(out, cam, t, NO, "NO!", 0, 0.66, 0.8, "#ff5a4a", 0.04); }
  if (id === 20) {
    const k = smooth((t - PAYS) / 0.28); leo(add(ROOM, 0.48, 0, -0.9), [{ t: T, expr: "angry", L: "chest", R: "hips", look: -0.8 }, { t: PAYS, expr: "mean", L: [-0.72, 0.28], speed: 1.5 }]);
    max(add(ROOM, -0.48, 0, -0.9), [{ t: T, expr: "smug", L: "hips", R: [0.5, 0.35], look: 0.8 }, { t: PAYS + 0.3, expr: "grin", R: [0.55, 0.05], speed: 1.5 }]); bill(add(ROOM, 0.4 - 0.48 * k, 1.12 + 0.1 * k, -0.7), 0.36, 0.1);
  }
  if (id === 21) {
    const hit = t >= SLAP; max(add(ROOM, -0.26, 0, -0.95), [{ t: T, expr: "grin", L: "hips", R: [0.35, 0.3], look: 0.4 }, { t: SLAP, expr: "pained", lean: -8, head: -10, look: -1, R: [0.5, 0.4], speed: 2 }, { t: SLAP + 0.4, expr: "dazed", lean: -3, head: 0 }]);
    if (!hit) bill(add(ROOM, -0.1, 1.15, -0.75), 0.34, 0.1); else { const f = t - SLAP; bill(add(ROOM, -0.1 - 0.5 * f, Math.max(0.05, 1.05 + 0.9 * f - 3.2 * f * f), -0.5), 0.34, 0.1 + 5 * f); }
    leo(add(ROOM, 0.5, 0, -0.85), [{ t: T, expr: "deadpan", L: "hang", R: "hips", look: -0.6 }, { t: SLAP - 0.3, expr: "mean", L: [0.3, -0.5], lean: 5, speed: 1.6 }, { t: SLAP - 0.07, expr: "angry", L: [-1.05, -0.38], lean: -8, speed: 2.4 }, { t: SLAP + 0.45, expr: "smug", L: "hips", lean: 0 }]);
    pow(out, (t - SLAP) / 0.36, add(ROOM, -0.04, 1.42, -0.78), 0.5, "#fff27a");
  }
  if (id === 22) { // the same picture as frame 0, plus a hand print
    const A = add(ROOM, -0.14, 0, -0.5); leo(add(ROOM, 0.52, 0, -1.25), [{ t: T, expr: "smug", L: "hips", R: "hips", look: -0.8 }, { t: 45.45, expr: "suspicious", R: "chin", look: -0.9 }]);
    max(A, [{ t: T, expr: "dazed", L: "hang", R: "cheek" }, { t: 44.55, expr: "smug", R: "pointUp", pointR: true, speed: 1.5 }, { t: 45.45, expr: "stern", L: TIP_L, R: TIP_R, crouch: 0.06, speed: 1.3 }]); card(out, "palm", 240, 280, fxPalm, add(A, 0.135, 1.33, 0.08), 0.17, 0.25, true); if (t > 45.6) press(A, 0.5);
  }
  if ([1, 3, 21, 22].includes(id)) focusVeil(out, cam, add(ROOM, 0, 1.2, -1.5), 0.4);
  if (id === 4 || id === 14) focusVeil(out, cam, add(ROOM, 0, 1.2, -1.5), 0.7);
  return out;
};
