// Who acts in each shot. Maya (coral coat, 14B, screen left), the man in grey (14A, window), TOON in the row behind is the witness.
import words from "../voice/words.json";
import { Beat, lipsync, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { SEAT_A, SEAT_B } from "../../../src/library/environments/cabin";
import { TOON, commuter } from "../../../src/library/characters/people";
import { GREY, MAYA, fxBuckle, fxFolded, fxNote14, fxNoteBack, fxReach, eyesOn, silhouette } from "../../../src/library/characters/flight";
import { type CamX, act, card, shout } from "../../../src/library/characters/watches";
import { CARD, CLICK1, CLICK2, CUT, DARK, DOWN, FALL, GRAB, HEAD, JACKET, OPEN, OUT, PULL, RISE, TURN, type V3 } from "./story";
export type { CamX };

const KID: V3 = [-0.02, 0.3, -0.62];
const veil = (out: Stage, cam: CamX, a: number, col = "6,6,26", d = 0.62) => { const h = 2.2 * d * Math.tan((cam.fov * Math.PI) / 360), p = cam.pos.clone().addScaledVector(cam.fwd, d); out.fx.push({ key: `dark|${a}|${col}`, cw: 8, ch: 8, draw: (q) => { q.g.fillStyle = `rgba(${col},${a})`; q.g.fillRect(0, 0, 8, 8); }, x: p.x, y: p.y, z: p.z, w: h, h, soft: true }); };

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T0 = CUT[id - 1];
  const maya = (b: Beat[]) => act(out, cam, t, 21, MAYA, "maya", SEAT_B, b, { sit: true, shadow: false });
  const man = (b: Beat[], talk?: [number, number]) => act(out, cam, t, 33, GREY, "grey", SEAT_A, b, { sit: true, stare: true, shadow: false, ...(talk ? { talk: lipsync(words, ...talk) } : {}) });
  const kid = (b: Beat[]) => act(out, cam, t, 60, TOON, "toon", KID, b, { shadow: false });
  const note = (x: number, y: number, w = 0.26, rot = 0) => card(out, "nb", 200, 240, fxNoteBack, [x, y, 0.32], w, rot);
  const extras = () => [[-2.05, -1.05, 0], [-2.95, 0, 3], [-2.05, -2.1, 1], [0.45, -2.1, 4]].forEach(([x, z, v], i) => act(out, cam, t, 70 + i, commuter(v), `c${v}`, [x, 0.46, z + 0.12], [{ t: 0, expr: "asleep", L: "belly", R: "belly", head: i % 2 ? 9 : -9 }], { sit: true, shadow: false }));
  const SMILE: Beat = { t: 0, expr: "smile", L: "belly", R: "belly", look: 0 };
  if (id !== 2 && !DARK.includes(id)) extras();
  if (id === 1) { // the hand finds it
    const u = clamp01((t - PULL) / 0.5), k = smooth(u), r = spring(t + 0.22, 2.2, 0.9), y = 0.02 + 0.62 * (1 - r) + 0.17 * k, z = 0.5 + 0.15 * k;
    card(out, "fold" + (t < PULL ? 1 : 0), 700, 460, (p) => fxFolded(p, t < PULL), [-0.55 + 0.05 * k, 0.15 + 0.17 * k, 0.4 + 0.2 * k], 0.42, 0.05 - 0.12 * k);
    const g = Math.round(8 * clamp01((t - GRAB + 0.08) / 0.12)) / 8; card(out, `arm${g}`, 700, 1400, (p) => fxReach(p, MAYA.jacket, g), [-0.52 + 0.05 * k, y + 0.57, z], 0.42, 0.06);
  }
  if (id === 3) { maya([{ t: T0, expr: "suspicious", L: [-0.3, 0.42], R: [0.3, 0.42], head: 4 }, { t: OPEN, expr: "neutral", L: [-0.2, 0.3], R: [0.2, 0.3], speed: 1.5 }]); man([SMILE]); note(-0.45, 0.92, 0.3); kid([{ t: 0, expr: "neutral", L: "chest", R: "chest", look: -0.6 }]); }
  if (id === 4) { const s = spring(t - T0 + 0.06, 4, 0.8); pin(out, cam, "noteM", 1000, 1200, (p) => fxNote14(p, MAYA.jacket), 0, 0.12 - 0.9 * (1 - s), 0.94 + 0.03 * (t - T0), -0.03); }
  if (id === 5) maya([{ t: T0, expr: "shock", L: "chest", R: "chest", look: 0 }, { t: TURN, look: 1, expr: "nervous", speed: 0.7 }]);
  if (id === 6) { man([SMILE]); kid([{ t: 0, expr: "suspicious", L: "chest", R: "chest", look: 0.9 }]); }
  if (id === 7) { man([SMILE]); maya([{ t: T0, expr: "suspicious", L: "chest", R: "chest", look: 1 }, { t: 9.6, lean: -6, expr: "nervous", speed: 1.4 }]); kid([{ t: 0, expr: "suspicious", L: "chest", R: "chest", look: 0.8 }]); }
  if (id === 8) man([SMILE]);
  if (id === 9) { man([{ ...SMILE, L: [-0.12, 0.62], R: [0.12, 0.62] }]); note(0.45, 0.84); maya([{ t: T0, expr: "nervous", L: "belly", R: "chest", look: 1, lean: -3 }, { t: JACKET, L: [0.16, 0.42], expr: "stern", speed: 0.6 }, { t: DOWN, expr: "shock", speed: 1.5 }]); kid([{ t: 0, expr: "nervous", L: "chest", R: "chest", look: -0.8 }]); }
  if (id === 10) { const s = spring(t - T0 + 0.06, 4, 0.8); pin(out, cam, "noteG", 1000, 1200, (p) => fxNote14(p, GREY.jacket, undefined, undefined, GREY.skin), 0, 0.12 - 0.9 * (1 - s), 0.92 + 0.03 * (t - T0), 0.05); }
  if (id === 11) { const s = spring(t - T0, 4, 0.8), k = 0.012 * (t - T0); pin(out, cam, "noteM", 1000, 1200, (p) => fxNote14(p, MAYA.jacket), -0.2 - 1.4 * (1 - s), 0.55, 0.5 + k, -0.06); pin(out, cam, "noteG", 1000, 1200, (p) => fxNote14(p, GREY.jacket, undefined, undefined, GREY.skin), 0.2 + 1.4 * (1 - s), -0.07, 0.5 + k, 0.05); }
  if (id === 12) { man([{ ...SMILE, L: [-0.12, 0.62], R: [0.12, 0.62] }, { t: HEAD, look: -1, head: -8, speed: 0.8 }]); note(0.45, 0.84); maya([{ t: T0, expr: "shock", L: [0.16, 0.42], R: "chest", look: 1, lean: -4 }]); kid([{ t: 0, expr: "shock", L: "cheek", R: "cheek", look: 0.6 }]); }
  if (id === 13) man([{ t: T0, expr: "smile", L: "belly", R: "belly", look: -1, head: -8 }, { t: 20.05, expr: "smug", lean: -5, speed: 1.2 }], [19.0, 20.7]);
  if (id === 14) { maya([{ t: T0, expr: "nervous", L: [0.16, 0.42], R: "chest", look: 1 }, { t: 21.2, expr: "terror", lean: -5, speed: 1.6 }]); kid([{ t: 0, expr: "shock", L: "cheek", R: "cheek", look: 0.4 }, { t: 21.3, expr: "terror", L: "head", R: "head", speed: 1.6 }]); }
  if (id === 15 || id === 18) { // people in the dark: black shapes with moonlight on the edge, and their eyes
    const shut = (...a: number[]) => (a.some((x) => Math.abs(t - x) < 0.07) ? 1 : 0), up = id === 18, on = t > OUT + 0.12, lk = up ? 1 : smooth((t - 22.7) / 0.2);
    veil(out, cam, 0.5, "6,6,26", up ? 4.25 : 3.62); veil(out, cam, 0.35); act(out, cam, t, 60, TOON, "toon", [-0.02, 0.36, -0.2], [{ t: 0, expr: "neutral", L: "chest", R: "chest" }], { shadow: false, stare: true }); const k = silhouette(out);
    const who = (i: number, o: typeof MAYA, key: string, x: number) => { act(out, cam, t, i, o, key, up ? [x, 0, 0.4] : [x, 0.46, 0.12], up ? [{ t: 0, expr: "neutral", L: "hips", R: "hips", crouch: 0.42 }, { t: RISE, crouch: 0, L: "chest", R: "chest", speed: 1.5 }] : [{ t: 0, expr: "neutral", L: "belly", R: "belly" }], { sit: !up, shadow: false, stare: true }); return silhouette(out); };
    const m = who(21, MAYA, "maya", -0.45), g = who(33, GREY, "grey", 0.45);
    if (on) { eyesOn(out, cam, m, shut(22.45), lk); eyesOn(out, cam, g, 0, -lk); eyesOn(out, cam, k, shut(22.9, 23.1, 25.85), 0, 0.42); }
  }
  if (id === 16 || id === 17) { const c = id === 16 ? CLICK1 : CLICK2, u = Math.round(10 * clamp01((t - c) / 0.1)) / 10; pin(out, cam, `bk${id}|${u}`, 1400, 2600, (p) => fxBuckle(p, id === 16 ? MAYA.jacket : GREY.jacket, u), 0, -0.02, 1.3, id === 16 ? -0.05 : 0.05); veil(out, cam, 0.9); }
  if (id === 19) { const u = clamp01((t - FALL) / 0.75), y = 1.2 - 1.17 * u * u; if (t >= FALL) card(out, "fold0", 700, 460, (p) => fxFolded(p, false), [-0.45 + 0.12 * Math.sin(u * 6.3), Math.max(0.17, y), 0.5], 0.46, 0.35 * Math.sin(u * 6.3) + 0.05);
    veil(out, cam, 0.3); shout(out, cam, t, CARD, "PART 2", 0, 0.56, 0.8, "#ffd23a", -0.04); shout(out, cam, t, CARD + 0.55, "THEY'RE\nBOTH HIDING\nSOMETHING", -0.03, 0.24, 0.96, "#ff5a50", 0.02); }
  if ([4, 10, 11].includes(id)) veil(out, cam, 0.45);
  if ([5, 8, 13].includes(id)) focusVeil(out, cam, id === 5 ? [-0.45, 1.36, 0.1] : [0.45, 1.36, 0.1], 0.55);
  return out;
};
