// Scene entry for the renderer (src/engine/Renderer.tsx).
import type { SceneDef } from "../../../src/engine/Renderer";
import { World, loadKit } from "./world";
import { TOTAL, SHOTS, layersAt, dofAt, blurAt } from "./story";

export const scene: SceneDef = {
  frames: TOTAL,
  makeWorld: (kit) => new World(kit),
  loadKit,
  layersAt,
  dofAt,
  blurAt,
  cast: "rich", // detailed people (hair, clothes, 25 faces); "classic" is the look of every video up to 2026-12-26
  lightOf: (id) => SHOTS[id - 1].light,
};
