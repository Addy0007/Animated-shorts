// Santa's whole flying team as one placement: sleigh card, Santa sitting in it (person card, can be squashed), a stack of
// presents, two pairs of reindeer ahead (+x), optional heat glow + fire trails. Cards are layered by pushing them away
// from the camera. Moved here from santa-one-night cast.ts on its second use (santa-hotline).
import * as THREE from "three";
import { Pen, Expr, SANTA } from "./people";
import { reindeer, sleigh, fxGift, fxGlow, fxTrail, DeerOpts } from "./christmas";
import { Stage, CamInfo, Place, q, lidAt, person } from "../../engine/cards";

type V3 = [number, number, number];
export type CamF = CamInfo & { fwd: THREE.Vector3 };
export type TeamStage = { places: (Place & { sx?: number; sy?: number })[]; fx: Stage["fx"] };
export type Team = { heat?: number; soot?: number; eye?: DeerOpts["eye"]; santa?: Expr; sq?: [number, number]; noSanta?: boolean };

const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
/** move a point away from the camera by d */
export const awayFrom = (cam: CamF, a: V3, d: number): V3 => [a[0] + cam.fwd.x * d, a[1], a[2] + cam.fwd.z * d];
const fxAt = (out: TeamStage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot?: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft });

/** one wrapped present card (5 colourways by i) */
export const giftAt = (out: TeamStage, i: number, at: V3, w: number) => {
  const bc = ["#3f9a5a", "#d8323a", "#3f7fd5", "#e8a83a", "#9a5ad8"][i % 5], rc = ["#e8c45a", "#f6f3ee", "#e8c45a", "#d8323a", "#f6f3ee"][i % 5];
  fxAt(out, `gift|${i % 5}`, 400, 400, (p) => fxGift(p, bc, rc), at, w, w);
};

/** the sleigh team: sleigh centred at c, Santa in the seat, two pairs of reindeer ahead (+x), all scaled by k.
 *  Santa's card may be squashed with o.sq = [sx, sy] (the world must apply place.sx / sy). */
export const sleighTeam = (out: TeamStage, cam: CamF, t: number, c: V3, k = 1, o: Team = {}) => {
  const ph = q((t * 2.2) % 1, 8), heat = q(o.heat ?? 0, 10), soot = q(o.soot ?? 0, 4), eye = o.eye ?? "open";
  fxAt(out, `sleigh|${heat}|${soot}`, 1000, 600, (p) => sleigh(p, { heat, soot }), c, 4 * k, 2.4 * k);
  if (!o.noSanta) {
    const at = awayFrom(cam, add(c, -0.2 * k, -0.15 * k, 0), 0.25 * k);
    const pl: Place & { sx?: number; sy?: number } = person(cam, { i: 7, o: SANTA, okey: "santa" }, at[0], at[1], at[2], { side: false, mirror: false },
      { mode: "sit", blink: lidAt(t, 7), expr: o.santa ?? "grin" }, {}, k);
    if (o.sq) { pl.sx = o.sq[0]; pl.sy = o.sq[1]; }
    out.places.push(pl);
    for (let i = 0; i < 3; i++) giftAt(out, i, awayFrom(cam, add(c, (-1.25 + i * 0.3) * k, (0.85 + (i % 2) * 0.3) * k, 0), 0.5 * k), 0.55 * k);
  }
  for (const [dx, d, nose] of [[6.9, 0.5, false], [6.6, 0, true], [3.9, 0.5, false], [3.6, 0, false]] as [number, number, boolean][]) {
    const p2 = q((ph + (dx > 5 ? 0.25 : 0) + d) % 1, 8);
    const at = awayFrom(cam, add(c, dx * k, 0.45 * k, 0), d * k);
    if (heat > 0.05) fxAt(out, "glow", 400, 400, (p) => fxGlow(p), awayFrom(cam, at, 0.1), 5 * k * heat, 4 * k * heat, 0, true);
    fxAt(out, `deer|${p2}|${heat}|${soot}|${nose}|${eye}`, 1000, 700, (p) => reindeer(p, { phase: p2, heat, soot, nose, eye }), at, 3 * k, 2.1 * k);
    if (heat > 0.3) { const fp = q((t * 7 + dx) % 1, 6); fxAt(out, `trail|${fp}`, 600, 240, (p) => fxTrail(p, fp), awayFrom(cam, add(at, -2.6 * k, 0, 0), -0.05), 5 * k * heat, 2 * k * heat, 0, true); }
  }
};
