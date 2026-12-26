// Who acts in each shot: beats per character + props that follow the hands. Pure function of shot id + time.
import * as THREE from "three";
import { Beat, PerformOpts, perform, spring, track } from "../../../src/engine/perform";
import { CamInfo, Stage, blob, person, q, setLightName } from "../../../src/engine/cards";
import { focusVeil, foreground } from "../../../src/library/environments/depth";
import { DAD, Outfit, Pen, TOON } from "../../../src/library/characters/people";
import { fxShout } from "../../../src/library/characters/labels";
import { fxSpeech } from "../../../src/library/characters/bubbles";
import { fxDrop } from "../../../src/library/characters/leafy";
import { fxSunFace, fxGone, fxShard, fxMoonFace, fxPriceTag, fxPhoton, fxEyesDark, fxLolly, fxSunscreen, fxCream, fxCan, fxFlower, fxIceBlock, fxIcicles, fxSweat, fxSmoke } from "../../../src/library/characters/cosmos";
import { critter, jelly, tubeWorm } from "../../../src/library/characters/deepsea";
import { V3, SPACE, EAR, RIDE, MOONP, G, SEA, ROOM, POP, SNAP, MOONOFF, CLICK } from "./story";

export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
type Hand = (side: -1 | 1) => V3;
type Extra = PerformOpts & { sit?: boolean; scale?: number; wind?: number; shadow?: boolean };

/** place one acting character; returns where its hands are in the world (for props) */
const act = (out: Stage, cam: CamX, t: number, i: number, o: Outfit, key: string, p: V3, beats: Beat[], e: Extra = {}): Hand => {
  const a = perform(t, beats, { i, ...e }), k = e.scale ?? 1, kid = o.build === "kid", A = a.fo.act!;
  if (e.sit) a.fo.mode = "sit";
  if (e.wind) A.drag = [-e.wind + 5 * Math.sin(t * 31), -8 + 4 * Math.sin(t * 23)];
  out.places.push({ ...person(cam, { i, o, okey: key }, p[0] + a.x, p[1] + a.y, p[2], { side: false, mirror: false }, a.fo, {}, k), sx: a.sx, sy: a.sy });
  if (e.shadow !== false) blob(out, p[0] + a.x, p[1], p[2], k * Math.max(0.4, 1 - a.y), 1);
  const W = kid ? 0.484 : 0.51, H = kid ? 0.455 : 0.48, sh = e.sit ? 0.42 : kid ? 0.79 : 1.14, hip = e.sit ? 0.15 : kid ? 0.51 : 0.73, r = ((a.fo.tilt ?? 0) * Math.PI) / 180;
  return (side) => { const h = side < 0 ? A.L! : A.R!, x = h[0] * W, y = sh - h[1] * H - hip, X = (x * Math.cos(r) + y * Math.sin(r)) * a.sx * k + a.x, Y = (hip - x * Math.sin(r) + y * Math.cos(r)) * a.sy * k + a.y;
    return [p[0] + cam.right.x * X - cam.fwd.x * 0.05, p[1] + Y, p[2] + cam.right.z * X - cam.fwd.z * 0.05]; };
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, rot = 0, soft = false, h = (w * ch) / cw) => { if (w > 0.002) out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, rot, soft }); };
/** prop held at `off` (fractions of its size from the card centre), rotated about the hand */
const held = (out: Stage, cam: CamX, key: string, cw: number, ch: number, draw: (p: Pen) => void, hand: V3, w: number, rot: number, off: [number, number]) => {
  const h = (w * ch) / cw, x = -off[0] * w, y = -off[1] * h, X = x * Math.cos(rot) - y * Math.sin(rot), Y = x * Math.sin(rot) + y * Math.cos(rot);
  fx(out, key, cw, ch, draw, [hand[0] + cam.right.x * X, hand[1] + Y, hand[2] + cam.right.z * X], w, rot);
};
/** pinned to the frame: u, v in -1..1, size = part of the frame width */
const pin = (out: Stage, cam: CamX, key: string, cw: number, ch: number, draw: (p: Pen) => void, u: number, v: number, size: number, rot = 0) => {
  const d = 0.8, hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * 0.5625, p = cam.pos.clone().addScaledVector(cam.fwd, d).addScaledVector(cam.right, u * hw).addScaledVector(cam.up, v * hh);
  fx(out, key, cw, ch, draw, [p.x, p.y, p.z], size * 2 * hw, rot);
};
const shout = (out: Stage, cam: CamX, t: number, t0: number, text: string, u: number, v: number, size: number, fill?: string, rot = 0) => { const s = spring(t - t0, 4, 0.42); if (s > 0) pin(out, cam, `sh|${text}|${fill}`, 800, 360, (p) => fxShout(p, text, fill), u, v, size * (1 + 1.1 * Math.max(0, 1 - s)) * Math.min(1, (t - t0) * 20 + 0.2), rot); };
// seconds left on the clock, run like a time-lapse
const CLOCK: [number, number][] = [[1.3, 500], [3.45, 497], [5.6, 470], [7.7, 281], [9.25, 214], [10.95, 77], [12.42, 4]];
const clock = (out: Stage, cam: CamX, t: number, v = 0.7, size = 0.62, u = 0) => {
  let i = 0; while (i < CLOCK.length - 2 && t > CLOCK[i + 1][0]) i++; const [a, x] = CLOCK[i], [b, y] = CLOCK[i + 1], s = Math.max(3, Math.round(x + (y - x) * cl((t - a) / (b - a)))), txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const k = t < 2 ? 1 + 0.9 * Math.max(0, 1 - spring(t - 1.3, 4, 0.42)) : 1 + 0.02 * Math.sin(t * 40); if (t > 1.3) pin(out, cam, `clk|${txt}|${s < 60}`, 800, 360, (p) => fxShout(p, txt, s < 60 ? "#ff5a4a" : "#ffd23a"), u, v, size * k, 0.01 * Math.sin(t * 9));
};
const sunCard = (out: Stage, p: V3, w: number, t: number, puff = 0, rot = 0) => { const pf = q(puff, 40), sp = q(t * 0.35 % 0.4488, 60), l = t > 0.4 && t % 2.3 < 0.12 ? 1 : 0; fx(out, `sun|${pf}|${sp}|${l}`, 1000, 1000, (g) => fxSunFace(g, pf, sp, l), p, w, rot); };
const puff = (out: Stage, t: number, t0: number, p: V3, w: number, dur = 0.55) => { const u = (t - t0) / dur; if (u <= 0 || u >= 1) return; const k = q((1 - u) * 0.75, 10); fx(out, `sm|${k}`, 200, 200, (g) => fxSmoke(g, "255,250,240", k), p, w * (0.5 + 0.8 * u), u, true); };
const HEAT: Outfit = { ...TOON, skin: "#ffb08a" }, COLD: Outfit = { ...TOON, skin: "#c4dcf6" }, ICE: Outfit = { ...TOON, skin: "#a4d4f4" }, ICEDAD: Outfit = { ...DAD, skin: "#a4d4f4" };

export const BED = at(G, 0, 0.46, 0), DADP = at(G, -2.3, 0, -1.2), POT = at(G, -2.98, 0, -0.95);
const lolly = (out: Stage, cam: CamX, h: V3, melt = 0, rot = 0, w = 0.2) => { const m = q(melt, 24); held(out, cam, `lol|${m}`, 300, 600, (p) => fxLolly(p, m), h, w, rot, [0, -0.36]); };
const flower = (out: Stage, t: number, frozen = false) => { const s = frozen ? 0.3 : q(Math.sin(t * 4.2), 16); fx(out, `fl|${s}|${frozen}`, 300, 500, (p) => fxFlower(p, s, "#ff6b9a", frozen), at(POT, 0, 0.4, 0.1), 0.5); };
const dad = (out: Stage, cam: CamX, t: number, beats: Beat[], o = DAD, key = "dad", pour = true, p0 = DADP) => {
  const h = act(out, cam, t, 31, o, key, p0, beats)(-1), tip = 0.18 + 0.1 * Math.sin(t * 5);
  held(out, cam, "can", 500, 400, (p) => fxCan(p), [h[0], h[1], h[2] + 0.06], 0.62, tip, [0.16, 0.2]);
  if (pour) for (let i = 0; i < 7; i++) { const u = (t * 1.9 + i / 7) % 1; fx(out, "drop", 40, 200, (p) => fxDrop(p), [h[0] - 0.44 - 0.1 * u, h[1] - 0.18 - 0.62 * u * u, h[2] + 0.1], 0.035, -0.15); }
};

const B2: Beat[] = [{ t: 1.7, expr: "grin", R: [0.4, 0.18], L: "hips", head: -4 }, { t: 2.3, expr: "lick", R: [0.28, -0.12], head: 7, lean: 3 }, { t: 2.85, expr: "smile_closed", R: [0.5, 0.1], head: -6, lean: -4, L: [-0.55, -0.35] }];
const B4: Beat[] = [{ t: 5, expr: "grin", R: [0.5, 0.1], L: "hips" }, { t: 6.3, L: "up", head: 8 }, { t: 7.0, L: "hips", head: -6 }];
const B5: Beat[] = [{ t: 7.4, expr: "whistle", L: [-0.72, 0.4], R: "hips", head: -5, lean: -4, look: -1 }, { t: 8.0, head: 7, lean: 3, hop: 0.05 }, { t: 8.5, head: -7, lean: -4, hop: 0.05 }, { t: 8.95, expr: "grin", look: 0, R: "up", head: 4 }];
const B6: Beat[] = [{ t: 9, expr: "smile", R: [0.62, -0.18], L: [0.1, 0.5], head: -3 }, { t: 9.62, expr: "smile_closed", R: [0.56, -0.3], head: -9, lean: -4 }, { t: 9.98, expr: "pained", R: [0.52, -0.36], head: 9, lean: -7, hit: 0.14, speed: 1.6 }, { t: 10.42, expr: "neutral", R: [0.66, 0.1], lean: 0, head: 0 }];
const B7: Beat[] = [{ t: 10.8, expr: "pained", R: [0.46, 0.1], L: [-0.3, -0.3], lean: 5, head: 10 }, ...Array.from({ length: 9 }, (_, i): Beat => ({ t: 11.0 + i * 0.15, L: [i % 2 ? -0.28 : -0.62, -0.34], speed: 2 })), { t: 11.75, expr: "dazed", head: -11, lean: -5 }];
const B8: Beat[] = [{ t: 12.3, expr: "whistle", L: [-0.72, 0.4], R: "hips" }, { t: 12.62, expr: "grin", R: "up", head: 7, lean: 3, hop: 0.06, look: 0 }];
const B9: Beat[] = [{ t: 13, expr: "smile", R: [0.5, 0.2], L: "hips" }, { t: 13.45, expr: "lick", R: [0.46, -0.02], head: 6, lean: 3 }];
const B12: Beat[] = [{ t: 16.2, expr: "nervous", L: "chest", R: "chest", head: -5, look: 0.6 }, { t: 16.75, expr: "relief_open", R: [0.62, -0.95], pointR: true, L: "hips", hop: 0.08, head: 9, lean: -4, look: 1 }, { t: MOONOFF + 0.05, expr: "shock", L: "cheek", R: "cheek", pointR: false, hop: 0.1, head: 0, lean: 0, look: 0.4, speed: 1.5 }];
const B15: Beat[] = [{ t: 23.3, expr: "whistle", L: "hips", R: "hips", head: 4 }, { t: 24.35, expr: "smile", R: "up", head: -6, lean: -4 }, { t: 25.05, expr: "shock", look: -1, L: "shrug", R: "shrug", hop: 0.1, lean: 8 }];
const B16: Beat[] = [{ t: 25.6, expr: "teeth" as never, L: [0.16, 0.3], R: [-0.16, 0.36], lean: 3 }, ...Array.from({ length: 16 }, (_, i): Beat => ({ t: 25.9 + i * 0.11, lean: i % 2 ? 2.4 : -1.4, head: i % 2 ? -3 : 3, speed: 2 }))];
B16[0].expr = "pained";
const B17: Beat[] = [{ t: 0, expr: "pained", L: [0.16, 0.3], R: [-0.16, 0.36], lean: 3, head: 5 }], D17: Beat[] = [{ t: 0, expr: "whistle", L: [-0.72, 0.4], R: "up", head: -6, lean: -4 }];
const B21: Beat[] = [{ t: 36.6, expr: "smile_closed", L: "hips", R: "hips", look: 1, head: 3 }, { t: 37.25, expr: "relief_open", L: "cheer", R: "cheer", head: -8, lean: -5, hop: 0.05 }, { t: 38.2, expr: "smile_closed", L: "hips", R: [0.7, 0.05], head: 8, lean: 4 }];
const B22: Beat[] = [{ t: 38.9, expr: "smile_closed", L: "hips", R: "hips", head: 5, lean: 2 }, { t: 39.5, expr: "neutral", head: 0, lean: 0, look: 0 }, { t: 39.95, expr: "nervous", look: 1, head: 9, lean: -3, R: "chin", speed: 0.8 }, { t: 40.2, expr: "shock", L: "cheek", R: "cheek", hop: 0.06, lean: -6 }];
const CRIT = ["#ff8ac0", "#8ae06a", "#ffb84a", "#9a8aff", "#5ad8e0"];

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day");
  if (id === 1 || id === 23) {
    if (id === 23) { sunCard(out, SPACE, 3.6, 0.0, 0); return out; }
    if (t < POP) { const u = cl((t - 0.08) / 0.74), pf = u * u * (3 - 2 * u); sunCard(out, at(SPACE, 0.03 * pf * Math.sin(t * 70), 0, 0), 3.6 * (1 + 0.24 * pf + 0.03 * pf * Math.sin(t * 50)), t, pf, 0.03 * pf * Math.sin(t * 44)); }
    else { const u = t - POP, e = 1 - Math.exp(-3.2 * u); fx(out, `gone|${q(t * 0.3, 20)}`, 1000, 1000, (p) => fxGone(p, q(t * 0.3, 20)), at(SPACE, 0, 0, -0.2), 3.6 * spring(u - 0.1, 3, 0.5));
      for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.7 + (3.4 + 1.6 * Math.sin(i * 7)) * e; fx(out, `shd|${i % 6}`, 200, 200, (p) => fxShard(p, i % 6), at(SPACE, Math.cos(a) * r, Math.sin(a) * r - 0.9 * u * u, 0.3 + (i % 5) * 0.35 * e), (0.62 + 0.26 * Math.sin(i * 3)) * Math.max(0, 1 - u * 0.9), i + u * 7 * (i % 2 ? 1 : -1)); }
      clock(out, cam, t, 0.02, 0.86); }
  } else if (id === 2) {
    focusVeil(out, cam, at(G, 0, 1.0, 0), 0.5); lolly(out, cam, act(out, cam, t, 10, TOON, "toon", BED, B2, { sit: true, shadow: false })(1)); clock(out, cam, t, 0.72, 0.5);
    foreground(out, cam, "leaves", -0.95, -0.98, 0.8, "#1f5a2a", at(G, 0, 1, 0), 0.5, 0.4);
  } else if (id === 3) {
    fx(out, `gone|${q(t * 0.3, 20)}`, 1000, 1000, (p) => fxGone(p, q(t * 0.3, 20)), at(SPACE, 0, 0.3, 0), 3.0);
    const a = Math.atan2(EAR[1] - 0.3, EAR[0]), L = Math.hypot(EAR[0], EAR[1] - 0.3) - 1.1; // photons run from the empty outline to the Earth
    for (let i = 0; i < 9; i++) { const last = i === 8, u = 0.98 - i * 0.115 + (t - 3.45) * 0.17 - (last ? 0.07 : 0); if (u < 0.1 || u > 1) continue; const s = Math.sin(i * 2.6) * 0.55 * (last ? 0 : 1), r = q((t * 2.6 + i * 0.37) % 1, 16);
      fx(out, `ph|${r}|${last}`, 300, 500, (p) => fxPhoton(p, r, last), [Math.cos(a) * L * u - Math.sin(a) * s, 0.3 + Math.sin(a) * L * u + Math.cos(a) * s, 0.4 + (i % 3) * 0.2], (last ? 0.9 : 0.72) * cl((1 - u) * 12), a + Math.PI / 2 + 0.08 * Math.sin(t * 14 + i), true); }
    { const n = Math.round(497 - 27 * cl((t - 3.45) / 2.15)), x = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; fx(out, `clk|${x}|false`, 800, 360, (p) => fxShout(p, x, "#ffd23a"), at(SPACE, 0, 0.3, 0.3), 2.5); }
  } else if (id === 4) {
    sunCard(out, SKYSUN4, 5.2, t); dad(out, cam, t, [{ t: 5, expr: "whistle", L: [-0.72, 0.4], R: "hips", look: -1 }, { t: 6.2, head: 6, hop: 0.05 }, { t: 6.9, head: -6, hop: 0.05 }]); flower(out, t);
    lolly(out, cam, act(out, cam, t, 10, TOON, "toon", BED, B4, { sit: true, shadow: false })(1)); clock(out, cam, t, 0.76, 0.52, -0.38);
  } else if (id === 5) { focusVeil(out, cam, at(DADP, 0, 1.3, 0), 0.5); flower(out, t); dad(out, cam, t, B5); clock(out, cam, t, 0.76, 0.42); }
  else if (id === 6) {
    focusVeil(out, cam, at(G, 0, 1.0, 0), 0.55); const h = act(out, cam, t, 10, TOON, "toon", BED, B6, { sit: true, shadow: false })(1), sq = q(cl((t - 9.86) / 0.1) * cl((10.3 - t) / 0.2), 10), rot = 1.05 * cl((t - 9.5) / 0.25) * cl((10.7 - t) / 0.3) + 0.05;
    held(out, cam, `scr|${sq}`, 300, 500, (p) => fxSunscreen(p, sq), h, 0.24, rot, [0, -0.1]);
    if (t > 9.98) { const u = spring(t - 9.98, 5, 0.4); fx(out, "cream", 400, 400, (p) => fxCream(p, 1), at(BED, 0.01 * Math.sin(t * 5), 0.69 - 0.04 * cl(t - 10.1), 0.12), 0.54 * u, 0.2); fx(out, `eyc|${q(t % 1.1 < 0.1 ? 1 : 0, 1)}`, 400, 200, (p) => { fxEyesDark(p, t % 1.1 < 0.1 ? 1 : 0, [0, 0], 14); }, at(BED, 0.0, 0.72, 0.16), 0.3 * cl((t - 10.38) * 8)); }
    clock(out, cam, t, 0.76, 0.42);
  } else if (id === 7) {
    focusVeil(out, cam, at(G, 0, 1.0, 0), 0.6, "90,20,10"); lolly(out, cam, act(out, cam, t, 10, HEAT, "heat", BED, B7, { sit: true, shadow: false })(1), cl((t - 10.9) / 1.2), -0.15 - 0.5 * cl((t - 11.7) * 2));
    for (let i = 0; i < 6; i++) { const u = (t * 1.3 + i / 6) % 1, s = i % 2 ? 1 : -1; fx(out, "sweat", 100, 140, (p) => fxSweat(p), at(BED, s * (0.3 + 0.24 * u), 0.8 + 0.25 * u - 0.55 * u * u + i * 0.015, 0.1), 0.07 * (1 - u * 0.4), s * 0.5 * (1 - 2 * u)); }
    clock(out, cam, t, 0.76, 0.5);
  } else if (id === 8) { focusVeil(out, cam, at(DADP, 0, 1.5, 0), 0.6); dad(out, cam, t, B8); shout(out, cam, t, 12.5, "3", 0.02, 0.66, 0.95, "#ff5a4a"); }
  else if (id === 9) { focusVeil(out, cam, at(G, 0, 1.0, 0), 0.55); lolly(out, cam, act(out, cam, t, 10, TOON, "toon", BED, B9, { sit: true, shadow: false })(1)); shout(out, cam, t, 13.3, "2", 0.02, 0.66, 0.95, "#ff5a4a"); }
  else if (id === 10) { sunCard(out, SKYSUN, 4.6, t); shout(out, cam, t, 14.24, "1", 0.02, 0.72, 0.9, "#ff5a4a"); }
  else if (id === 11) {
    const u = t - CLICK, l = u < 0.32 ? 0 : [[0.32, 0.45], [0.62, 0.74], [1.05, 1.16]].some(([a, b]) => u > a && u < b) ? 1 : 0, lx = q(track(t, [[-9, 0], [CLICK + 0.5, -1], [CLICK + 0.92, 1], [CLICK + 1.22, 0]], 5, 0.8, 0), 12);
    fx(out, `eyd|${l}|${lx}`, 400, 200, (p) => fxEyesDark(p, l, [lx, 0]), at(BED, 0.02, 0.72, 0.2), 0.3 * (1 + 0.25 * (1 - spring(u, 4, 0.4))));
  } else if (id === 12) {
    const off = t > MOONOFF; act(out, cam, t, 10, TOON, "toon", at(G, -0.28, 0.48, 0.3), B12, { shadow: false });
    const w = 4.8 * (off ? 1 - 0.12 * Math.exp(-9 * (t - MOONOFF)) * Math.cos((t - MOONOFF) * 26) : 1), d = off ? 1 : 0; fx(out, `moon|${d}`, 800, 800, (p) => fxMoonFace(p, off ? "caught" : "smug", d, [-0.6, 0.6]), MOONSKY, w);
  } else if (id === 13) {
    const l = [18.95, 19.75].some((b) => t > b && t < b + 0.12) ? 1 : 0, lx = q(track(t, [[-9, 0], [18.9, -1], [19.6, 1], [20.1, 0]], 4, 0.8, 0), 12), s = spring(t - 19.05, 2.6, 0.3), sw = 0.32 * Math.exp(-1.6 * Math.max(0, t - 19.05)) * Math.sin((t - 19.05) * 8);
    fx(out, `moonC|${l}|${lx}`, 800, 800, (p) => fxMoonFace(p, "caught", 0.8, [lx, 0.1], l), at(MOONP, 0.03 * Math.sin(t * 30) * Math.exp(-3 * (t - 18.4)), 0.95, 0), 2.6, 0.05 * Math.sin(t * 2.4)); fx(out, "tag", 600, 300, (p) => fxPriceTag(p, "BORROWED"), at(MOONP, 0.32, -0.42 + 1.6 * (1 - s), 0.4), 1.75 * cl((t - 19.05) * 12), -0.1 + sw);
  } else if (id === 14) {
    const e = earthAt(t), un = t > SNAP; fx(out, `gone|${q(t * 0.3, 20)}`, 1000, 1000, (p) => fxGone(p, q(t * 0.3, 20)), at(SPACE, 0, 0.3, 0), 2.4);
    const bl = [20.9, 21.35, 22.9].some((b) => t > b && t < b + 0.12) ? 1 : 0, lx = q(track(t, [[-9, 0], [20.75, -0.8], [SNAP + 0.1, 0.9], [22.7, -0.9]], 4, 0.8, 0), 12); fx(out, `eye|${bl}|${lx}|${un}`, 400, 200, (p) => fxEyesDark(p, bl, [lx, un ? 0 : -0.7]), at(e, 0, 0.35, 1.62), un ? 1.5 : 1.3, un ? -0.12 : 0);
    if (un) puff(out, t, SNAP, at(EAR, -0.25, 1.9, 0.5), 1.8);
  } else if (id === 15) {
    act(out, cam, t, 10, TOON, "toon", at(RIDE, 0, 1.52, 0), B15, { wind: 22, shadow: false }); shout(out, cam, t, 23.86, "30 KM/S", 0, 0.68, 0.9, "#6ad8ff", 0.05);
  } else if (id === 16) {
    act(out, cam, t, 10, COLD, "cold", at(G, 0, 0, 1.3), B16); const u = q(cl((t - 27.2) / 0.35), 12), hy = 0.86; if (u > 0) fx(out, `icc|${u}`, 600, 200, (p) => fxIcicles(p, u), at(G, 0.02, hy - 0.06, 1.42), 0.36);
    for (let i = 0; i < 3; i++) { const b = 26.0 + i * 0.72, k = (t - b) / 0.8; if (k > 0 && k < 1) { const kk = q((1 - k) * 0.7, 10); fx(out, `sm|${kk}`, 200, 200, (g) => fxSmoke(g, "255,250,240", kk), at(G, 0.2 + 0.3 * k, 0.95 + 0.16 * k, 1.5), 0.2 + 0.24 * k, 0, true); } }
  } else if (id === 17) {
    act(out, cam, 1, 10, ICE, "ice", at(G, 0.52, 0.02, 1.4), B17, { life: 0 }); dad(out, cam, 1, D17, ICEDAD, "icedad", false, at(G, -0.78, 0, 1.2));
    const s = 1 + 0.03 * Math.exp(-6 * Math.max(0, t - 29.1)) * Math.sin((t - 29.1) * 40) * (t > 29.1 ? 1 : 0); fx(out, "iceb", 600, 900, (p) => fxIceBlock(p), at(G, 0.52, 0.74, 1.6), 1.05 * s, 0, true, 1.62 * s); fx(out, "iceb", 600, 900, (p) => fxIceBlock(p), at(G, -0.84, 1.1, 1.45), 1.5 * s, 0, true, 2.4 * s);
    shout(out, cam, t, 29.12, "-70°C", 0, 0.7, 0.86, "#7ae0ff", -0.04);
  } else if (id === 18) {
    act(out, cam, 1, 10, ICE, "ice", at(SEA, 0.1, 20.85, -1.2), B17, { life: 0, shadow: false }); fx(out, "iceb", 600, 900, (p) => fxIceBlock(p), at(SEA, 0.1, 21.58, -0.98), 1.15, 0, true, 1.62); party(out, t, 5);
    for (let i = 0; i < 9; i++) { const ph = q((t * 1.1 + i * 0.31) % 1, 20), k = i % 3; fx(out, `je|${k}|${ph}`, 300, 500, (p) => jelly(p, ["#8fe8ff", "#ff9ad8", "#ffd86a"][k], ph), at(SEA, [-0.85, 0.75, 0.05][k] + 0.12 * Math.sin(t * 2 + i), 17.5 - i * 1.65 + 0.15 * Math.sin(t * 3 + i), -0.6 - k * 0.7), 0.85 - k * 0.12, 0.12 * Math.sin(t * 2.4 + i), true); }
  } else if (id === 19) { party(out, t, 5); foreground(out, cam, "leaves", 0.98, -0.95, 0.75, "#04182a", at(SEA, 0, 1, -0.8), 0.6, -0.4); }
  else if (id === 20) {
    const ph = q((t * 0.8) % 1, 24), tk = q(t > 35.55 && t < 36.7 ? Math.abs(Math.sin(t * 13)) : 0, 8), l = t > 35.35 && t < 35.47 ? 1 : 0, lx = q(track(t, [[-9, 0], [35.2, -1], [35.55, 0.2]], 4, 0.8, 0), 12); focusVeil(out, cam, at(SEA, 0, 0.9, 0.3), 0.6, "2,10,30");
    fx(out, `cr0|${ph}|${tk}|${l}|${lx}`, 500, 500, (p) => critter(p, CRIT[0], ph, "puzzled", lx, l, tk), at(SEA, 0, 0.72 + 0.02 * Math.sin(t * 5), 0.3), 0.95, -0.12 * spring(t - 35.2, 3, 0.4));
    const s = spring(t - 35.5, 3.4, 0.45); fx(out, "wsun", 640, 440, (p) => fxSpeech(p, "What's\na sun?", { tail: 0 }), at(SEA, 0.04, 1.44, 0.35), 0.88 * s, 0.02 * Math.sin(t * 3));
  } else if (id === 21 || id === 22) {
    sunCard(out, at(ROOM, 0.82, 1.86, -2.1), 0.72, t, id === 22 && t > 40.3 ? 0.3 * cl((t - 40.3) * 4) : 0); act(out, cam, t, id === 21 ? 10 : 12, TOON, "toon", at(ROOM, -0.32, 0, -1), id === 21 ? B21 : B22, { life: id === 21 ? 1 : 0.6 });
  }
  return out;
};
/** Earth in the wow shot: strains on the tether, then slides off along its orbit */
export const earthAt = (t: number): V3 => { const u = Math.max(0, t - SNAP), j = t < SNAP ? 0.05 * cl((t - 20.7) / 1) * Math.sin(t * 46) : 0; return at(EAR, j + 0.5 * u + 1.05 * u * u, 0.18 * u + 0.35 * u * u, -0.5 * u * u); };
export const SKYSUN4: V3 = at(G, 2.4, 11.4, -22), SKYSUN: V3 = at(G, 1.6, 20.9, -24), MOONSKY: V3 = at(G, 1.9, 11.2, -24);
const party = (out: Stage, t: number, n: number) => {
  for (let i = 0; i < n; i++) { const ph = q((t * 2.1 + i * 0.27) % 1, 24), b = Math.abs(Math.sin((t * 2.1 + i * 0.27) * Math.PI)), x = [-0.8, -0.3, 0.3, 0.8, 0.0][i], z = i === 4 ? 0.35 : -0.5 + (i % 2) * 0.35, w = i === 4 ? 0.6 : 0.54;
    fx(out, `cr|${i}|${ph}`, 500, 500, (p) => critter(p, CRIT[i], ph, i % 2 ? "smile" : "happy"), at(SEA, x + 0.05 * Math.sin(t * 6.6 + i), 0.34 + 0.24 * b, z), w * (1 - 0.06 * b), 0.2 * Math.sin((t * 2.1 + i * 0.27) * Math.PI), false, w * (0.92 + 0.12 * b)); }
  for (const [i, x, z, h] of [[0, -1.12, -1.2, 1.5], [1, -0.72, -1.5, 1.15], [2, 0.72, -1.4, 1.2], [3, 1.12, -1.1, 1.6]]) { const s = q(Math.sin(t * 6.6 + i * 1.3), 16); fx(out, `tw|${s}`, 200, 600, (p) => tubeWorm(p, s, 1), at(SEA, x, h / 2 - 0.05, z), h / 3, 0); }
  for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1, v = i % 3; fx(out, "smoke", 200, 200, (g) => fxSmoke(g), at(SEA, [-1.25, 0.15, 1.45][v] + 0.25 * Math.sin(u * 5 + i), [1.95, 2.55, 2.1][v] + 1.7 * u, -2.6), (0.5 + 1.1 * u) * Math.min(1, (1 - u) * 4), i + u, true); }
};
