// "You Will Miss This". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "invisible-gorilla",
  folder: "2026-12-27_invisible-gorilla",
  title: "You Will Miss This",
  scene,
  coverFrame: 20,
  words,
  captions: { emphasis: ["Six.", "dinosaur?", "gorilla", "Half", "never", "Twenty", "skips", "three"] },
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
