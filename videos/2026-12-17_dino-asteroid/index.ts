// "What If the Asteroid Missed the Dinosaurs?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "dino-asteroid",
  folder: "2026-12-17_dino-asteroid",
  title: "What If the Asteroid Missed the Dinosaurs?",
  scene,
  words,
  captions: { emphasis: ["asteroid", "missed", "Mexico", "soot", "sun", "survive", "king", "shrew-sized", "Terrible", "smart", "window", "sandwich"] },
  coverFrame: 610,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
