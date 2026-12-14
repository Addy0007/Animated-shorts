// 2D contact sheet of the Emu War drawings (design check only)
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide, FARMER, GUNNER, MAJOR } from "./videos/emu/toon";
import { emuSide, emuFront, rabbit, pigeon, fxTick, fxTally } from "./videos/emu/critters";
type Cell = (p: Pen) => void;
const CELLS: Cell[] = [
  (p) => emuSide(p, { pose: "stand" }), (p) => emuSide(p, { pose: "walk", phase: 0.25 }), (p) => emuSide(p, { pose: "run", phase: 0.1 }),
  (p) => emuSide(p, { pose: "peck", peck: 1, chew: 1 }), (p) => emuSide(p, { pose: "look", eye: "smug" }), (p) => emuFront(p, { chew: 0 }),
  (p) => emuFront(p, { hat: true, eye: "smug" }), (p) => bodyFront(p, FARMER, { mode: "stand", expr: "grin", prop: "hips", seed: 3 }),
  (p) => bodyFront(p, FARMER, { mode: "stand", expr: "nervous", prop: "beg", seed: 3 }), (p) => bodyFront(p, GUNNER, { mode: "stand", expr: "stern", seed: 2 }),
  (p) => bodyFront(p, MAJOR, { mode: "stand", expr: "stern", prop: "salute", seed: 5 }), (p) => bodySide(p, GUNNER, { mode: "push", pose: 0.3, expr: "stern", seed: 2 }),
  (p) => rabbit(p, 0.25), (p) => pigeon(p, 0.2), (p) => { p.g.scale(1.2, 1.2); fxTick(p); }, (p) => { p.g.scale(0.9, 0.9); fxTally(p, 23); },
];
const W = 270, H = 450;
export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = React.useState(() => delayRender("sheet"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfe3c2"; g.fillRect(0, 0, 1080, 1920);
    CELLS.forEach((c, i) => { g.save(); g.translate((i % 4) * W, Math.floor(i / 4) * H + 60); g.scale(W / 600, W / 600); c(new Pen(g)); g.restore(); });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
