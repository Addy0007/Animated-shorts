// Who is where per frame: pure function of shot id + time.
import { Pen, Expr, FrontOpts, Outfit, commuter, YOU, fxBurst } from "../../../src/library/characters/people";
import { fxSpeech, fxThought } from "../../../src/library/characters/bubbles";
import { fxCross } from "../../../src/library/characters/leafy";
import { fxTag, fxMark } from "../../../src/library/characters/labels";
import { Stage, CamInfo, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { V3, WALK, GIANT, SQ, PLAIN, SPACE, ARM, NOPE, SIGN, SQUASH0, SQUASH1, W_AT, L_AT, H_AT, CUBIC, DOT_TAG, DUST, ALL8, MINE, MINE2, BOX, EARTH_R, DOT_DIR } from "./story";

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

type Pose = Partial<FrontOpts> & { y?: number };
const who = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, okey: string, at: V3, p: Pose = {}, scale = 1, shadow = true, side = false, mirror = false) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o, okey }, at[0], at[1] + y, at[2], { side, mirror }, { mode: "stand", blink: lidAt(t, i), ...fo }, side ? { mode: "march", phase: fo.phase, expr: "smile" } : {}, scale));
  if (shadow && !fo.mode?.startsWith("sit")) blob(out, at[0], 0, at[2], scale, 1);
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot });
/** label tag that pops in at t0 */
const tag = (out: Stage, t: number, t0: number, text: string, at: V3, w: number, fill?: string) => {
  const u = (t - t0) / 0.3; if (u <= 0) return;
  const s = q(pop(u), 30) * w;
  fxAt(out, `tag|${text}|${fill ?? ""}`, 600, 260, (p) => fxTag(p, text, fill), at, s, s * 260 / 600);
};
const OUT = (i: number) => commuter(i);
const ok = (i: number) => `c${i % 12}`;

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");

  if (id === 1) {
    // everyone strolls toward the glass box (side views, heading +x)
    for (let i = 0; i < 38; i++) {
      const sp = 1.0 + 0.7 * hh(i, 3), x = -22 + hh(i, 1) * 24 + sp * t, z = -7 + hh(i, 2) * 14;
      who(out, cam, t, 100 + i, OUT(i), ok(i), add(WALK, x, 0, z), { phase: q((t * sp * 0.7 + hh(i, 4)) % 1, 24) }, 1, true, true, false);
    }
  } else if (id === 2) {
    const P = add(GIANT, 0, 0, 60);
    who(out, cam, t, 200, YOU, "you", P, { expr: t < NOPE ? "shock" : "dazed" });
    tag(out, t, SIGN, "THE SIZE OF\nA COUNTRY?", add(GIANT, 0, 66, 58), 78, "#fff6d6");
    const u = (t - NOPE) / 0.25;
    if (u > 0) { const s = q(pop(u), 30) * 80; fxAt(out, "cross", 300, 300, fxCross, add(GIANT, 0, 62, 62), s, s); }
  } else if (id === 3) {
    // 12 x 10 people; they start spread out and converge to a tight, staggered grid
    const k = ease((t - SQUASH0) / (SQUASH1 - SQUASH0)), jam = ease((t - SQUASH0 - 1.4) / 1.8);
    const COLS = 13, ROWS = 11;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const gx = (c - (COLS - 1) / 2) * 0.46 + ((r % 2) * 0.23 - 0.1), gz = (r - (ROWS - 1) / 2) * 0.42;
      const sx = (c - (COLS - 1) / 2) * 2.6 + (hh(i, 7) - 0.5) * 3.2, sz = (r - (ROWS - 1) / 2) * 2.2 + (hh(i, 8) - 0.5) * 2.4;
      const x = sx + (gx - sx) * k + 0.05 * Math.sin(t * 9 + i) * k, z = sz + (gz - sz) * k;
      const e: Expr = jam > 0.55 ? (i % 3 ? "pained" : "shock") : k > 0.1 ? "nervous" : "neutral";
      who(out, cam, t, 300 + i, OUT(i), ok(i), add(SQ, x, 0, z), { expr: e }, 1, k < 0.5);
    }
    if (t > 12.0) tag(out, t, 12.0, "NO GAPS", add(SQ, 0, 5.5, 0.5), 2.9, "#fff6d6");
  } else if (id === 4 || id === 5 || id === 7) {
    const hb = BOX.h, hw = BOX.w / 2, hd = BOX.d / 2;
    if (id !== 7) {
      tag(out, t, W_AT, "1 km", add(PLAIN, 0, 3.4, hd + 9), 26);
      tag(out, t, L_AT, "1 km", add(PLAIN, hw + 11, 3.4, 0), 26);
      tag(out, t, H_AT, "½ km", add(PLAIN, -hw - 14, hb + 6, hd + 2), 26);
    }
    if (id === 5) tag(out, t, CUBIC, "LESS THAN\n1 km³", add(PLAIN, 0, hb + 42, 0), 120, "#ffe88a");
    if (id === 7) tag(out, t, ALL8, "ALL 8 BILLION", add(PLAIN, 0, hb + 24, 0), 118, "#ffe88a");
  } else if (id === 6) {
    const dot: V3 = [SPACE[0] + DOT_DIR[0] * EARTH_R, SPACE[1] + DOT_DIR[1] * EARTH_R, SPACE[2] + DOT_DIR[2] * EARTH_R];
    const ph = q((t * 0.8) % 1, 20);
    const sc = t < 27.2 ? 0.7 : 5.2;
    fxAt(out, `mark|${ph}`, 300, 300, (p) => fxMark(p, ph), [dot[0] + DOT_DIR[0] * 0.6, dot[1] + DOT_DIR[1] * 0.6, dot[2] + DOT_DIR[2] * 0.6], sc, sc);
    tag(out, t, DOT_TAG, "THE BOX", [dot[0] - 30, dot[1] + 22, dot[2] + 20], 50, "#fff6d6");
    tag(out, t, DUST, "A SPECK\nOF DUST", [dot[0] + 26, dot[1] + 36, dot[2] + 20], 56, "#ffe88a");
  } else if (id === 8) {
    const L: V3 = add(ARM, -0.48, 0.45, 0), R: V3 = add(ARM, 0.48, 0.45, 0);
    const tug = t >= MINE ? Math.sin((t - MINE) * 18) * 0.03 : 0;
    who(out, cam, t, 800, OUT(3), "armL", add(L, tug, 0, 0), { mode: "sit", y: 0.2, expr: t < MINE ? "stern" : "grin" }, 1, false);
    who(out, cam, t, 801, OUT(8), "armR", add(R, -tug, 0, 0), { mode: "sit", y: 0.2, expr: t < MINE ? "stern" : "stern" }, 1, false);
    // everyone else, squashed into rows behind
    for (let r = 0; r < 3; r++) for (let c = -5; c <= 5; c++) {
      const i = r * 20 + c + 10, x = c * 0.78 + (r % 2) * 0.39, z = -1.3 - r * 0.9, y = 0.1 + r * 0.55;
      if (r === 0 && Math.abs(c) <= 1) continue;
      who(out, cam, t, 810 + i, OUT(i + 4), ok(i + 4), add(ARM, x, y, z), { mode: "sit", y: 0.2, expr: (i % 2 ? "pained" : "nervous") }, 1, false);
    }
    tag(out, t, MINE, "MINE.", add(ARM, -0.55, 1.95, 0.8), 0.78, "#ffffff");
    tag(out, t, MINE2, "MINE!!", add(ARM, 0.58, 1.95, 0.8), 0.86, "#ffd0cf");
    if (t >= MINE2) fxAt(out, `burst|${q(ease((t - MINE2) / 0.4), 10)}`, 500, 500, (p) => fxBurst(p, ease((t - MINE2) / 0.4), "#ffe27a"), add(ARM, 0, 1.15, 0.3), 1.0, 1.0);
  }
  void fxSpeech; void fxThought;
  return out;
};
