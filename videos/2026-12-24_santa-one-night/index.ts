// "What If Santa Had to Visit Every Home in One Night?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "santa-one-night",
  folder: "2026-12-24_santa-one-night",
  title: "What If Santa Had to Visit Every Home in One Night?",
  scene,
  words,
  captions: { emphasis: ["Santa", "night", "million", "thirty-one", "2,500", "Blink", "300", "thousand", "3,000", "air", "meteors", "flat", "presents", "Mum", "dad"] },
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
