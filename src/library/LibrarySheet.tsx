// Library contact sheet: every character / critter / icon drawing on one 9:16 page (studio: "library-sheet"). Add new library drawings to CELLS.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide, FARMER, GUNNER, MAJOR } from "./characters/people";
import { fxAtomFace, fxBill, fxBrain, fxCloudlet, fxFingers, fxTips } from "./characters/tiny";
import { emuSide, emuFront, rabbit, pigeon, fxTick, fxTally } from "./characters/animals";
import { fxShout, fxTag, fxMark, fxPhone, fxRadio } from "./characters/labels";
import { fxFlag } from "./characters/flags";
import { GRANDMA, GRANDPA, STUDENT, SANTA } from "./characters/people";
import { reindeer, sleigh, fxGift } from "./characters/christmas";
import { COLONEL, airman } from "./characters/people";
import { fxSunFace, fxMoonFace } from "./characters/cosmos";
import { critter, jelly } from "./characters/deepsea";
import { GREY, MAYA, fxBuckle, fxNote14 } from "./characters/flight";
import { GUARD, SLEEPER, baby, fxBurger, fxWatch, wear } from "./characters/watches";
import { fxNews, fxRotary, fxRadar, fxTablet } from "./characters/retro";
import { trex, sauropod, shrew, dinosauroid, fern, fxCrown } from "./characters/dinos";
import { coolRex, fxBall, fxScan, gorilla } from "./characters/lab";
import { cell, fxToilet, fxTruck } from "./characters/guts";
type Cell = (p: Pen) => void;
const CELLS: Cell[] = [
  (p) => emuSide(p, { pose: "stand" }), (p) => emuSide(p, { pose: "walk", phase: 0.25 }), (p) => emuSide(p, { pose: "run", phase: 0.1 }),
  (p) => emuSide(p, { pose: "peck", peck: 1, chew: 1 }), (p) => emuSide(p, { pose: "look", eye: "smug" }), (p) => emuFront(p, { chew: 0 }),
  (p) => emuFront(p, { hat: true, eye: "smug" }), (p) => bodyFront(p, FARMER, { mode: "stand", expr: "grin", prop: "hips", seed: 3 }),
  (p) => bodyFront(p, FARMER, { mode: "stand", expr: "nervous", prop: "beg", seed: 3 }), (p) => bodyFront(p, GUNNER, { mode: "stand", expr: "stern", seed: 2 }),
  (p) => bodyFront(p, MAJOR, { mode: "stand", expr: "stern", prop: "salute", seed: 5 }), (p) => bodySide(p, GUNNER, { mode: "push", pose: 0.3, expr: "stern", seed: 2 }),
  (p) => rabbit(p, 0.25), (p) => pigeon(p, 0.2), (p) => { p.g.scale(1.2, 1.2); fxTick(p); }, (p) => { p.g.scale(0.9, 0.9); fxTally(p, 23); },
  (p) => { p.g.scale(0.4, 0.4); p.g.translate(0, 1200); trex(p, { expr: "smug" }); }, (p) => { p.g.scale(0.4, 0.4); p.g.translate(0, 1200); sauropod(p, {}); },
  (p) => shrew(p, {}), (p) => dinosauroid(p, {}), (p) => fern(p, {}), (p) => { p.g.scale(1.1, 1.1); fxCrown(p); },
  (p) => { p.g.scale(1, 1); fxTag(p, "LESS THAN\n1 km³"); }, (p) => { p.g.translate(0, 120); p.g.scale(0.75, 0.75); fxShout(p, "HO HO!"); }, (p) => { p.g.scale(1.6, 1.6); fxMark(p, 0.3); },
  (p) => bodyFront(p, GRANDMA, { mode: "stand", expr: "smile", seed: 4 }), (p) => bodyFront(p, GRANDPA, { mode: "stand", expr: "grin", seed: 6 }),
  (p) => bodyFront(p, STUDENT, { mode: "stand", expr: "shock", seed: 2 }), (p) => { p.g.scale(1.4, 1.4); fxPhone(p); }, (p) => { p.g.scale(1.1, 1.1); fxRadio(p); },
  ...(["GBR", "USA", "SOV", "UN", "KOR_U", "KOR_S", "KOR_N", "DEU", "FRA", "POL"] as const).map((c) => (p: Pen) => { p.g.translate(0, 300); fxFlag(p, c); }),
  (p) => bodyFront(p, SANTA, { mode: "stand", expr: "laugh", seed: 3 }), (p) => { p.g.translate(-20, 300); p.g.scale(0.62, 0.62); reindeer(p, { nose: true }); },
  (p) => { p.g.translate(0, 360); p.g.scale(0.6, 0.6); sleigh(p); }, (p) => { p.g.translate(100, 400); fxGift(p); },
  (p) => bodyFront(p, COLONEL, { mode: "stand", expr: "stern", seed: 5 }), (p) => bodyFront(p, airman(2), { mode: "stand", expr: "grin", seed: 2 }),
  (p) => { p.g.translate(60, 220); p.g.scale(0.6, 0.6); fxNews(p, 1, 1); }, (p) => { p.g.translate(50, 400); p.g.scale(1, 1); fxRotary(p, "#c8202c"); },
  (p) => { p.g.translate(50, 300); p.g.scale(0.85, 0.85); fxRadar(p, 0.8, 1); }, (p) => { p.g.translate(0, 360); p.g.scale(0.86, 0.86); fxTablet(p, 0.4); },
  (p) => { p.g.translate(0, 250); p.g.scale(0.6, 0.6); fxSunFace(p); }, (p) => { p.g.translate(0, 250); p.g.scale(0.72, 0.72); fxMoonFace(p, "caught", 0.8); }, (p) => { p.g.translate(50, 300); critter(p); }, (p) => { p.g.translate(100, 200); p.g.scale(1.3, 1.3); jelly(p); },
  (p) => gorilla(p, {}), (p) => { p.g.scale(0.4, 0.4); p.g.translate(0, 1200); coolRex(p, { expr: "smug" }); }, (p) => { p.g.translate(100, 300); p.g.scale(2, 2); fxBall(p, "red", 0.3); }, (p) => { p.g.translate(100, 300); p.g.scale(2, 2); fxBall(p, "basket", 0.3); }, (p) => { p.g.translate(0, 300); p.g.scale(0.6, 0.6); fxScan(p); },
  (p) => bodyFront(p, GUARD, { mode: "stand", expr: "stern", seed: 3, act: { L: [-0.4, 0.72], R: [0.4, 0.72] } }), (p) => bodyFront(p, wear(SLEEPER, "#ffd23a"), { mode: "stand", expr: "asleep", seed: 2, act: { L: [-0.6, 0.5], R: [0.1, 0.6] } }),
  (p) => { p.g.translate(0, 250); p.g.scale(0.43, 0.43); fxWatch(p, { text: "23:59", label: "LEFT", loose: true }); }, (p) => { p.g.translate(0, 220); p.g.scale(0.85, 0.85); baby(p, { wake: 1 }); }, (p) => { p.g.translate(50, 300); fxBurger(p); },
  (p) => bodyFront(p, MAYA, { mode: "stand", expr: "nervous", seed: 3 }), (p) => bodyFront(p, GREY, { mode: "stand", expr: "smile", seed: 4 }), (p) => { p.g.translate(50, 200); p.g.scale(0.5, 0.5); fxNote14(p, MAYA.jacket); }, (p) => { p.g.translate(20, 60); p.g.scale(0.4, 0.4); p.g.beginPath(); p.g.rect(0, 500, 1400, 1300); p.g.clip(); fxBuckle(p, MAYA.jacket, 1); },
  (p) => { p.g.translate(50, 200); fxToilet(p, "sad"); }, (p) => { p.g.translate(0, 200); cell(p, { c: "#8a5028", mood: "proud", stache: true, cane: true, suitcase: "#a8683a", hat: "#6a3a1e" }); }, (p) => { p.g.translate(0, 250); p.g.scale(0.66, 0.66); fxTruck(p); },
  (p) => { p.g.translate(0, 350); p.g.scale(0.6, 0.6); fxFingers(p); }, (p) => { p.g.translate(0, 300); p.g.scale(0.3, 0.3); fxTips(p, 0.3); }, (p) => { p.g.translate(0, 150); fxCloudlet(p, "70,190,255"); p.g.translate(100, 150); fxAtomFace(p, "grumpy"); },
  (p) => { p.g.translate(0, 180); p.g.scale(0.74, 0.74); fxBrain(p, 1, true); }, (p) => { p.g.translate(80, 400); fxBill(p); },
];
const COLS = 9, W = 1080 / COLS, H = W * 5 / 3;
export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = React.useState(() => delayRender("sheet"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfe3c2"; g.fillRect(0, 0, 1080, 1920);
    CELLS.forEach((c, i) => { g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H + 30); g.scale(W / 600, W / 600); c(new Pen(g)); g.restore(); });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
