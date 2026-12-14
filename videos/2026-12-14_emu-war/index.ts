// "The Army That Lost to Birds" (Emu War, 1932). Trial short #1: made 2026-12-14.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, FLASH_AT, TOTAL, CAMS, KICKS } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "emu-war",
  folder: "2026-12-14_emu-war",
  title: "The Army That Lost to Birds",
  scene,
  words,
  captions: { emphasis: ["lost", "emus", "machine", "guns", "tanks", "birds", "986"] },
  coverFrame: 1820,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
    flash: [FLASH_AT, FLASH_AT + 4],
    planned: [
      ...Object.values(CAMS).flat().filter((k) => k.cut).map((k) => [k.f, k.f] as [number, number]),
      ...KICKS.map(([t]) => [Math.round(t * 30), Math.round(t * 30) + 8] as [number, number]),
    ],
  },
};
export default video;
