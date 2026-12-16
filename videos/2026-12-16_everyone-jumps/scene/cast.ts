// Who stands where per frame: pure function of shot id + time.
import { Pen, Expr, FrontOpts, Outfit, townsfolk, KID, PARENT, FARMER, MAJOR } from "../../../src/library/characters/people";
import { Stage, CamInfo, hh, q, lidAt, person, blob, setLightName } from "../../../src/engine/cards";
import { V3, BUS, SEA, SPACE, JUMP, LAND, HOPS } from "./story";

const OUTFITS: Outfit[] = [townsfolk(0), townsfolk(1), townsfolk(2), townsfolk(3), townsfolk(4), townsfolk(5), KID, PARENT, FARMER, MAJOR];
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** front rows are 1.0 m apart in x, 0.9 m in z */
const CROWD = Array.from({ length: 19 * 22 }, (_, i) => {
  const c = i % 19, r = Math.floor(i / 19);
  return { i, o: (i * 7 + r) % OUTFITS.length, x: (c - 9) * 0.86 + (r % 2) * 0.43 + (hh(i, 1) - 0.5) * 0.2, z: -r * 0.85 + (hh(i, 2) - 0.5) * 0.25 };
});

type Pose = Partial<FrontOpts> & { y?: number };
const one = (cam: CamInfo, out: Stage, i: number, o: number, x: number, z: number, t: number, p: Pose, shadow = true) => {
  const { y = 0, ...fo } = p;
  out.places.push(person(cam, { i, o: OUTFITS[o], okey: `o${o}` }, x, y, z, { side: false, mirror: false },
    { mode: "stand", blink: lidAt(t, i), ...fo }, {}, o === 6 ? 0.85 : 1));
  if (shadow) blob(out, x, 0, z, 1, y > 0.1 ? 0.6 : 1);
};
const crowd = (cam: CamInfo, out: Stage, t: number, pose: (i: number) => Pose, rows = 22) => {
  for (const c of CROWD) {
    if (c.i >= rows * 19) break;
    one(cam, out, c.i, c.o, c.x, c.z, t, pose(c.i), c.i < 19 * 7);
  }
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, soft });
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);

const bigText = (text: string, col: string) => (p: Pen) => {
  const g = p.g;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = `900 ${text.length > 2 ? 140 : 330}px Arial Black, Arial`;
  g.lineWidth = 44; g.strokeStyle = "#241726"; g.strokeText(text, 300, 215);
  g.fillStyle = col; g.fillText(text, 300, 215);
};
const tick = (p: Pen) => {
  p.ell(250, 250, 220, 220, "#3fb45a", 18);
  p.line([[140, 260], [220, 340], [370, 170]], "#ffffff", 56);
};
/** magnifying lens with a hopping flea inside (own drawing), 800 x 800 */
const fleaLens = (hop: number) => (p: Pen) => {
  p.line([[590, 590], [750, 750]], "#8a5a3a", 70);
  p.ell(360, 360, 320, 320, "#cfeeff", 26);
  p.line([[110, 520], [610, 520]], "#c99a62", 34);
  const y = 430 - 200 * hop;
  for (const s of [-1, 1]) {
    p.stroke([[360 + s * 70, y + 30], [360 + s * 170, y - 40 + 60 * hop], [360 + s * (150 + 30 * hop), y + 85 + 50 * hop]], 18);
    p.stroke([[360 + s * 40, y + 50], [360 + s * 90, y + 95], [360 + s * 100, y + 90 + 40 * hop]], 16);
  }
  p.ell(360, y, 120, 92, "#8c3b2a", 14);
  p.ell(360, y - 100, 72, 62, "#a94a33", 14);
  for (const s of [-1, 1]) {
    p.ell(360 + s * 28, y - 112, 22, 26, "#ffffff", 8);
    p.dot(360 + s * 28, y - 108, 9);
    p.stroke([[360 + s * 30, y - 155], [360 + s * 80, y - 220]], 10);
  }
  p.arc(360, y - 90, 30, 18, 20, 160, 9);
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");
  if (id === 1) {
    // the whole crowd leaps together, twice: a hop, then a big one on "jumped"
    const hop = HOPS.find(([a, b]) => t >= a && t < b);
    const u = hop ? (t - hop[0]) / (hop[1] - hop[0]) : 0;
    const h = hop ? hop[2] * 4 * u * (1 - u) : 0;
    crowd(cam, out, t, (i) => {
      const y = h * (0.92 + 0.16 * hh(i, 7)), up = y > 0.12;
      return { y, mode: up && i < 19 * 2 ? "fall" : "stand",
        expr: (up ? (i % 3 === 0 ? "shock" : "laugh") : i % 9 === 0 ? "nervous" : i % 4 === 0 ? "grin" : "neutral") as Expr };
    });
  } else if (id === 2) {
    crowd(cam, out, t, (i) => ({ expr: (t > 5.6 ? (i % 3 ? "nervous" : "pained") : "neutral") as Expr }));
  } else if (id === 4) {
    const s = t - JUMP;
    crowd(cam, out, t, (i) => {
      if (s < -0.05) return { expr: (t > 16.3 ? "stern" : i % 5 === 0 ? "nervous" : i % 3 ? "neutral" : "grin") as Expr };
      const u = s - 0.12 * hh(i, 7) * (i > 2 ? 1 : 0);
      // leap, then hang in the air in slow motion
      const y = u <= 0 ? 0 : 0.95 * (1 - Math.exp(-u * 4)) + 0.08 * Math.sin(u * 3 + i);
      return { y, mode: y > 0.1 && i < 19 * 2 ? "fall" : "stand", expr: (i % 3 === 0 ? "shock" : "laugh") as Expr };
    });
    const n = t >= JUMP ? ["JUMP!", "#ffd84a"] : t >= 16.3 ? ["1", "#ff6a5a"] : t >= 14.04 ? ["2", "#ffd84a"] : t >= 12.25 ? ["3", "#7ddf6a"] : null;
    if (n) {
      const t0 = t >= JUMP ? JUMP : t >= 16.3 ? 16.32 : t >= 14.04 ? 14.04 : 12.25;
      const k = 0.4 + 0.6 * q(pop((t - t0) / 0.3), 30);
      const d = cam.pos.z, y = t >= JUMP ? 4.3 : 1.35 + d * 0.17;
      fxAt(out, `num${n[0]}`, 600, 430, bigText(n[0], n[1]), [0, y, 0.6], d * 0.27 * k, d * 0.195 * k);
    }
  } else if (id === 7) {
    const u = (t - 26.65) / (LAND - 26.65), down = t >= LAND;
    crowd(cam, out, t, (i) => ({ y: down ? 0 : Math.max(0, 1.6 * (1 - clamp(u + 0.05 * hh(i, 7)) ** 2)), mode: down || i >= 19 * 2 ? "stand" : "fall",
      expr: (down ? (i % 3 ? "relief" : "dazed") : i % 3 ? "shock" : "laugh") as Expr }));
    if (down && t < LAND + 0.9) {
      const a = q((t - LAND) / 0.9, 12);
      for (let k = 0; k < 14; k++) fxAt(out, `puff${a}`, 300, 300, (p) => {
        for (let j = 0; j < 5; j++) { const an = 2.8 + j * 0.96, d = 40 + 70 * a, r = (34 + 20 * (j % 2)) * (1 - 0.6 * a); p.ell(150 + d * Math.cos(an), 180 + d * 0.45 * Math.sin(an), r, r * 0.8, `rgba(238,225,205,${(1 - a).toFixed(3)})`, 0); }
      }, [(k - 6.5) * 0.9, 0.35, 0.6 - (k % 3) * 0.5], 1.6, 1.6, true);
    }
  } else if (id === 9) {
    const k = q(pop((t - 33.4) / 0.35), 30);
    if (k > 0) fxAt(out, "tick", 500, 500, tick, [SPACE[0] + 4, SPACE[1] + 10, SPACE[2] + 9], 4.6 * k, 4.6 * k);
  } else if (id === 6) {
    const hop = q(Math.abs(Math.sin((t - 23.6) * 5.5)), 14), k = q(pop((t - 23.5) / 0.35), 30);
    if (k > 0) fxAt(out, `flea${hop}`, 800, 800, fleaLens(hop), [SEA[0] - 1, SEA[1] + 17, SEA[2] + 5], 15 * k, 15 * k);
  } else if (id === 10) {
    const home = t >= 37.8;
    crowd(cam, out, t, (i) => ({ expr: (home ? (i % 4 === 0 ? "pained" : "nervous") : i % 5 === 0 ? "nervous" : "neutral") as Expr,
      look: q(Math.sin(t * 2.2 + i), 2) }));
  } else if (id === 11) {
    // the queue: snakes away from the bus door
    for (let i = 0; i < 220; i++) {
      const lane = Math.floor(i / 20), s = i % 20, dir = lane % 2 ? -1 : 1;
      const x = BUS[0] - 2.2 - (dir > 0 ? s : 19 - s) * 0.85, z = BUS[2] - 0.6 + lane * 1.5 + (hh(i, 3) - 0.5) * 0.3;
      one(cam, out, 700 + i, (i * 3) % OUTFITS.length, x, z, t, { expr: (i % 4 === 0 ? "pained" : i % 3 ? "stern" : "nervous") as Expr }, i < 80);
    }
  } else if (id === 12) {
    const ask = t >= 41.6;
    crowd(cam, out, t, (i) => (i === 19 * 4 + 9
      ? { expr: "grin", y: ask ? 0.9 : 0, wave: ask ? q(Math.sin(t * 11), 12) : undefined }
      : { expr: (ask ? "shock" : "nervous") as Expr }));
  }
  return out;
};
