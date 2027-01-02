// "What If You Zoomed In Until Your Fingers Touched?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "fingers-never-touch",
  folder: "2027-01-02_fingers-never-touch",
  title: "What If You Zoomed In Until Your Fingers Touched?",
  scene,
  words,
  captions: { emphasis: ["touching", "hundred", "mountains", "atoms", "edge", "cloud", "refuse", "shove", "touch", "no", "slaps", "never"] }, // words that always get the accent colour, e.g. ["lost", "birds"]
  coverFrame: 66, // straining face, fingers pressed
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
