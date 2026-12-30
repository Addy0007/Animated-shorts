// "Never Look Under Seat 14B (Part 1)". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "seat-14b-1",
  folder: "2026-12-30_seat-14b-1",
  title: "Never Look Under Seat 14B (Part 1)",
  scene,
  words,
  captions: { emphasis: ["under", "blinked", "same", "which"] },
  coverFrame: 175,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
