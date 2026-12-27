// Who acts in each shot: beats per character (src/engine/perform.ts). Helpers: depth.ts (veil behind
// the hero, things in front of the lens, on-screen text), impact.ts (blast, smoke, fire, debris, sound rings, dust at the feet).
import * as THREE from "three";
import { Beat, PerformOpts, perform } from "../../../src/engine/perform";
import { CamInfo, Stage, blob, person, setLightName } from "../../../src/engine/cards";
import { Outfit, TOON } from "../../../src/library/characters/people";
import type { V3 } from "./story";

export type CamX = CamInfo & { up: THREE.Vector3; fwd: THREE.Vector3; fov: number };

/** place one acting character; key = unique name of the outfit, i = unique number (blinks, idle, head shape) */
export const act = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, key: string, at: V3, beats: Beat[], opt: PerformOpts = {}) => {
  const a = perform(t, beats, { i, ...opt });
  out.places.push({ ...person(cam, { i, o, okey: key }, at[0] + a.x, at[1] + a.y, at[2], { side: false, mirror: false }, a.fo, {}), sx: a.sx, sy: a.sy });
  blob(out, at[0] + a.x, at[1], at[2], Math.max(0.4, 1 - a.y), 1);
};

// poses that hold: one change every 1-1.5 s, no swaying in between (npm run wobble)
const HERO: Beat[] = [
  { t: 0, expr: "smile", L: "hips", R: "hips" },
  { t: 0.6, expr: "shock", hop: 0.1, L: "shrug", R: "shrug", speed: 1.4 },
  { t: 1.5, expr: "grin", R: "pointUp", pointR: true, L: "hips" },
];

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] };
  setLightName("day");
  if (id === 1) { act(out, cam, t, 10, TOON, "toon", [0, 0, -0.8], HERO); }
  return out;
};
