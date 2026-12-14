// Scene entry for the renderer: what src/engine/Renderer.tsx needs from this video.
import type { SceneDef } from "../../../src/engine/Renderer";
import { World, loadKit } from "./world";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";

export const scene: SceneDef = {
  frames: TOTAL,
  makeWorld: (kit) => new World(kit),
  loadKit,
  layersAt,
  dofAt,
  lightOf: (id) => SHOTS[id - 1].light,
  flashAt: FLASH_AT,
};
