// Who is where per frame: pure function of shot id + time.
import { Pen, Expr, FrontOpts, Outfit, commuter, YOU } from "../../../src/library/characters/people";
import { fxThought } from "../../../src/library/characters/bubbles";
import { greenOf, fxLeafWings, fxLeaf, fxSun, fxBattery, fxReceipt, fxCross, fxDrop, fxFlake } from "../../../src/library/characters/leafy";
import { Stage, CamInfo, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { SHIFT, V3, ROOM, FIELD, PARK, OFFICE, GREEN_AT, PCT, SHEET, CRISIS, DIET, BILL, CUT } from "./story";

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const clamp = (x: number) => Math.max(0, Math.min(1, x));

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], 0, at[2], scale, 1);
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot });
/** leaf wings behind a person (k = how far they have grown 0..1, droop 0..1) */
const wings = (out: Stage, at: V3, k: number, droop = 0, col = "#4fae3a", w = 2.6) => {
  if (k <= 0.02) return;
  const s = w * k, d = q(droop, 10);
  fxAt(out, `wing|${d}|${col}`, 800, 500, (p) => fxLeafWings(p, d, col), [at[0], at[1] + 1.5 + 0.46 * k, at[2] - 0.12], s, s * 0.625);
};
const bubble = (out: Stage, t: number, text: string, head: V3, w: number, t0: number, fill?: string) => {
  const u = (t - t0) / 0.28; if (u <= 0) return;
  const s = q(pop(u), 30) * w;
  fxAt(out, `th|${text}|${fill ?? ""}`, 640, 440, (p) => fxThought(p, text, { tail: 0, fill }), [head[0], head[1] + s * 0.6875 * 0.42, head[2] + 0.3], s, s * 0.6875);
};
const sunAt = (out: Stage, at: V3, w: number, cool = false) => fxAt(out, `sun|${cool}`, 400, 400, (p) => fxSun(p, cool), at, w, w);
const battery = (out: Stage, t: number, t0: number, pct: number, label: string, at: V3, w: number) => {
  const u = (t - t0) / 0.3; if (u <= 0) return;
  const s = q(pop(u), 30) * w, pc = q(pct, 50);
  fxAt(out, `bat|${pc}|${label}`, 600, 300, (p) => fxBattery(p, pc, label), at, s, s / 2);
};
const sky = (out: Stage, kind: "rain" | "snow", t: number, base: V3) => {
  for (let k = 0; k < 40; k++) {
    const sp = kind === "rain" ? 7 : 1.2, fall = (t * sp * (0.8 + 0.4 * hh(k, 3)) + hh(k, 4) * 7) % 7;
    const x = base[0] + (hh(k, 1) - 0.5) * 6 + (kind === "snow" ? 0.3 * Math.sin(t * 2 + k) : 0), y = 6.5 - fall, z = base[2] + 3 - hh(k, 2) * 9;
    if (kind === "rain") fxAt(out, "drop", 40, 200, fxDrop, [x, y, z], 0.08, 0.4);
    else fxAt(out, "flake", 60, 60, fxFlake, [x, y, z], 0.1, 0.1);
  }
};

const G = (i: number) => greenOf(commuter(i + 2));
const gkey = (i: number) => `g${i}`;
const CROWD: [number, number][] = [[-1.1, 1.2], [1.1, 0.4], [-0.9, -1.4], [1.0, -2.6], [0.1, -4.0], [-1.2, -5.6], [1.2, -6.8], [0.0, -8.3]];

export const stage = (id: number, tAbs: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");
  const t = tAbs - SHIFT; // story time: 0 at "You wake up green"

  if (id === 1 && t < 0) {
    // the title question: a plain person under the smug sun, wondering
    who(out, cam, tAbs, 899, YOU, "you", add(FIELD, -0.5, 0, 0), { expr: tAbs > 1.9 ? "shock" : "neutral" });
    sunAt(out, add(FIELD, 0.6, 6.4, -5), 3.0);
    bubble(out, tAbs, "Photo-\nsynthesis?", add(FIELD, -0.1, 2.15, 0.0), 1.7, 1.6, "#e3ffe8");
  } else if (id === 1) {
    const green = t >= GREEN_AT, expr: Expr = t < 0.3 ? "relief" : t < GREEN_AT ? "neutral" : t < 2.7 ? "shock" : "grin";
    who(out, cam, t, 900, green ? greenOf(YOU) : YOU, green ? "yougreen" : "you", add(ROOM, 0, 0.62, -2.0), { mode: "sit", expr }, 1, false);
  } else if (id === 2) {
    who(out, cam, t, 910, greenOf(YOU), "yougreen", add(FIELD, -0.9, 0, 0), { expr: t >= PCT ? "nervous" : "smile" });
    sunAt(out, add(FIELD, 0.4, 6.8, -5), 3.0);
    battery(out, t, PCT, 0.01, "1%", add(FIELD, 0.65, 2.4, -0.5), 1.6);
  } else if (id === 3) {
    const sheet = ease((t - SHEET) / 1.4);
    who(out, cam, t, 920, greenOf(YOU), "yougreen", add(PARK, -1.1, 0, 4.9), { expr: sheet > 0.3 ? "shock" : "stern" });
  } else if (id === 4 || id === 5 || id === 10) {
    const k = id === 4 ? ease((t - 15.2) / 1.8) : 1;
    const list = id === 10 ? CROWD.slice(0, 5) : CROWD;
    list.forEach(([x, z], i) => {
      const at = add(FIELD, id === 10 ? (i === 0 ? 0 : x * 1.2) : x, 0, id === 10 ? (i === 0 ? 0 : z) : z);
      who(out, cam, t, 930 + i, G(i), gkey(i), at, { expr: id === 10 && i === 0 ? "grin" : id === 5 ? "relief_open" : id === 4 && t < 15.2 ? "neutral" : "relief" });
      wings(out, at, k, 0);
    });
    sunAt(out, add(FIELD, 0.2, 6.8, -8), 3.0, id !== 4);
    if (id === 5) bubble(out, t, "Mmm,\nsunbathing", add(FIELD, 0.3, 2.35, 0.6), 1.5, 22.0, "#fff7d6");
    if (id === 10) {
      const u = (t - BILL) / 0.3;
      if (u > 0) { const s = q(pop(u), 30) * 1.3; fxAt(out, "receipt", 400, 560, (p) => fxReceipt(p, ["GROCERIES", "Sun ........ $0", "Rain ....... $0", "TOTAL $0.00"]), add(FIELD, 0.72, 1.4, 0.7), s * 0.8, s * 1.12); }
    }
  } else if (id === 6) {
    const W: [number, number, number][] = [[-0.95, -0.8, 0], [0.95, -0.8, 1], [-0.95, -3.2, 2], [0.95, -3.2, 3]];
    W.forEach(([x, z, i]) => {
      const at = add(OFFICE, x, 0, z);
      who(out, cam, t, 940 + i, G(i + 3), gkey(i + 3), at, { mode: "sit", y: 0.6, expr: "relief" }, 1, false);
      wings(out, add(at, 0, 0.1, 0), ease((t - 24.0) / 1.2), 0.45, "#4fae3a", 2.2);
    });
    sunAt(out, add(OFFICE, 0, 4.6, -2.6), 1.9, true);
    const u = (t - 26.9) / 0.3;
    if (u > 0) { const s = q(pop(u), 30) * 1.0; fxAt(out, "cross", 300, 300, fxCross, add(OFFICE, -0.3, 1.35, -3.6), s, s); }
  } else if (id === 7 || id === 8 || id === 9) {
    const list = CROWD.slice(0, 6);
    list.forEach(([x, z], i) => {
      const at = add(FIELD, x, 0, z);
      const expr: Expr = id === 7 ? (i % 2 ? "pained" : "dazed") : id === 8 ? "relief" : (i % 2 ? "laugh" : "grin");
      who(out, cam, t, 950 + i, G(i), gkey(i), at, { expr });
      wings(out, at, 1, id === 9 ? 0 : 1, id === 8 ? "#b0873a" : "#4fae3a");
      if (id === 8) bubble(out, t, "Zzz", add(at, 0, 2.05, 0), 1.0, 34.3 + 0.18 * i, "#e8f0ff");
    });
    if (id === 7) battery(out, t, 28.1, 0.5 - 0.44 * ease((t - 28.1) / (CRISIS - 28.1)), t >= CRISIS ? "LOW" : "50%", add(FIELD, 0, 4.6, 0.5), 2.0);
    if (id === 9) bubble(out, t, "0 calories!", add(FIELD, 0.1, 2.15, -4.0), 1.7, DIET, "#e3ffe8");
    if (id === 8) sky(out, "snow", t, FIELD);
    if (id === 9) sky(out, "rain", t, FIELD);
  } else if (id === 11) {
    const cut = t >= CUT;
    const at = add(FIELD, 0.4, 0, -0.1);
    who(out, cam, t, 960, G(0), gkey(0), at, { expr: cut ? (t < CUT + 1.4 ? "shock" : "neutral") : "grin" });
    if (!cut) wings(out, at, 1, 0);
    else for (let k = 0; k < 9; k++) {
      const d = t - CUT, s = k % 2 ? 1 : -1, vx = s * (0.8 + 1.4 * hh(k, 1)), vy = 2.2 + 2.4 * hh(k, 2);
      const p: V3 = [at[0] + s * (0.5 + 0.7 * hh(k, 3)) + vx * d, 1.9 + vy * d - 4.2 * d * d, at[2] + 0.3 + 0.2 * k * 0.1];
      if (p[1] > 0.05) fxAt(out, "leaf", 300, 300, (pp) => fxLeaf(pp), p, 0.7, 0.7, d * (3 + k));
    }
  }
  return out;
};
