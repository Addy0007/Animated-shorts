// "What If World War Two Never Happened?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "no-ww2",
  folder: "2026-12-21_no-ww2",
  title: "What If World War Two Never Happened?",
  scene,
  words,
  captions: { emphasis: ["never", "70", "France", "map", "Germany", "Wall", "Korea", "Poland", "red", "United", "Cold", "Moon", "grandparents", "gadgets", "different"] },
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
