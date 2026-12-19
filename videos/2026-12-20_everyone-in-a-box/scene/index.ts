// Scene entry for the renderer (src/engine/Renderer.tsx).
import type { SceneDef } from "../../../src/engine/Renderer";
import { World, loadKit } from "./world";
import { TOTAL, SHOTS, layersAt, dofAt } from "./story";

export const scene: SceneDef = {
  frames: TOTAL,
  makeWorld: (kit) => new World(kit),
  loadKit,
  layersAt,
  dofAt,
  lightOf: (id) => SHOTS[id - 1].light,
};
