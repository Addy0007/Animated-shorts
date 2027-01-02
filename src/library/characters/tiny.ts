// Zooming into a touch: pressed fingertips (small and full frame), atoms as fuzzy clouds with a face (the nucleus is the nose), a brain on
// the phone, a $100 bill, a red hand print. First used: fingers-never-touch.
import { INK, Pen } from "./people";

type G = CanvasRenderingContext2D;
const ink = (g: G, w: number) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const rnd = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** 1000 x 600: two fists in front of a chest, index fingers pressed tip to tip (they cover the person's own hands at [+-0.44, 0.24]). press 0..1 bends and reddens the tips */
export const fxFingers = (p: Pen, press = 1, skin = "#ffe2c2", sleeve = "#1fa5a1") => {
  const g = p.g;
  for (const s of [-1, 1]) {
    g.save(); g.translate(500, 210); g.scale(s, 1);
    g.beginPath(); g.roundRect(372, 128, 110, 190, 34); g.fillStyle = sleeve; g.fill(); ink(g, 15);
    g.beginPath(); g.moveTo(250, 84); g.quadraticCurveTo(130, 64 - 26 * press, 4 + 6 * press, 66); g.quadraticCurveTo(-1, 100, 4, 134); g.quadraticCurveTo(130, 148, 250, 152); g.closePath(); g.fillStyle = skin; g.fill(); ink(g, 15);
    g.save(); g.clip(); const r = g.createRadialGradient(0, 100, 4, 0, 100, 120); r.addColorStop(0, `rgba(240,70,60,${0.85 * press})`); r.addColorStop(1, "rgba(240,70,60,0)"); g.fillStyle = r; g.fillRect(-10, 0, 200, 200); g.restore();
    g.beginPath(); g.roundRect(214, 74, 180, 226, 62); g.fillStyle = skin; g.fill(); ink(g, 15);
    for (const y of [158, 204, 250]) { g.beginPath(); g.moveTo(222, y); g.quadraticCurveTo(262, y + 7, 296, y - 2); ink(g, 11); }
    g.beginPath(); g.ellipse(300, 104, 64, 32, 0.25, 0, 7); g.fillStyle = skin; g.fill(); ink(g, 13);
    g.restore();
  }
};
/** 2000 x 1100: the same two fingertips, huge. press 0..1 flattens the tips against each other; nerve 0..1 = how far the signal has run */
export const fxTips = (p: Pen, press = 0, nerve = 0, skin = "#ffdcb8") => {
  const g = p.g;
  for (const s of [-1, 1]) {
    g.save(); g.translate(1000, 550); g.scale(s, 1); const f = 8 + 10 * (1 - press), b = 250 + 60 * press, flat = 50 + 150 * press;
    g.beginPath(); g.moveTo(1100, -300); g.lineTo(520, -290); g.bezierCurveTo(300, -285, 120, -b - 10, f, -flat); g.quadraticCurveTo(f - 4, 0, f, flat); g.bezierCurveTo(120, b + 10, 300, 290, 520, 290); g.lineTo(1100, 300); g.closePath();
    const c = g.createLinearGradient(0, -300, 0, 300); c.addColorStop(0, "#fff0da"); c.addColorStop(0.5, skin); c.addColorStop(1, "#e8a288"); g.fillStyle = c; g.fill(); ink(g, 24);
    g.save(); g.clip(); const r = g.createRadialGradient(0, 0, 20, 0, 0, 380); r.addColorStop(0, `rgba(238,60,70,${0.25 + 0.5 * press})`); r.addColorStop(1, "rgba(238,60,70,0)"); g.fillStyle = r; g.fillRect(-20, -400, 600, 800);
    g.strokeStyle = "rgba(190,84,72,.55)"; g.lineWidth = 11; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(330, 40, 60 + i * 46, 30 + i * 36, 0, 1.75, 4.5); g.stroke(); }
    if (nerve > 0) { const pts = Array.from({ length: 12 }, (_, i) => [70 + i * 92, (i % 2 ? -46 : 46) * (i ? 1 : 0)]); const n = nerve * 11; for (const [w, k] of [[58, "rgba(255,190,40,.45)"], [24, "#fff27a"]] as [number, string][]) { g.beginPath(); pts.forEach(([x, y], i) => { if (i <= n) { if (i) g.lineTo(x, y); else g.moveTo(x, y); } }); g.strokeStyle = k; g.lineWidth = w; g.lineJoin = "round"; g.stroke(); } }
    g.restore();
    g.beginPath(); g.moveTo(250, -262); g.bezierCurveTo(360, -330, 560, -338, 700, -300); g.bezierCurveTo(620, -226, 380, -206, 250, -262); g.fillStyle = "#ffe9e2"; g.fill(); ink(g, 17);
    g.restore();
  }
};
/** 600 x 600 SOFT card: an electron cloud without an edge. rgb "90,200,255"; v = one of a few speckle patterns (the electrons are never in one place) */
export const fxCloudlet = (p: Pen, rgb: string, v = 0) => {
  const g = p.g, r = g.createRadialGradient(300, 300, 0, 300, 300, 296); r.addColorStop(0, `rgba(${rgb},.95)`); r.addColorStop(0.45, `rgba(${rgb},.72)`); r.addColorStop(0.75, `rgba(${rgb},.26)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 600, 600);
  for (let i = 0; i < 230; i++) { const a = rnd(i, v + 1) * 6.283, d = 285 * Math.pow(rnd(i, v + 7), 0.72); g.fillStyle = `rgba(255,255,255,${0.8 * (1 - d / 300)})`; g.beginPath(); g.arc(300 + d * Math.cos(a), 300 + d * Math.sin(a), 3 + 4 * rnd(i, v + 3), 0, 7); g.fill(); }
};
export type Mood = "calm" | "smug" | "grumpy" | "strain" | "shout";
/** 400 x 300 face of an atom; look -1..1. The small bright nose is the nucleus */
export const fxAtomFace = (p: Pen, mood: Mood = "calm", look = 0) => {
  const g = p.g, mad = mood === "grumpy" || mood === "shout" || mood === "strain";
  for (const s of [-1, 1]) {
    const x = 200 + s * 78; if (mood === "strain") { g.beginPath(); g.moveTo(x - s * 36, 70); g.lineTo(x + s * 28, 96); g.lineTo(x - s * 36, 122); g.strokeStyle = INK; g.lineWidth = 17; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = 1; g.stroke(); }
    else { g.beginPath(); g.ellipse(x, 98, 44, mood === "smug" ? 32 : 50, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); ink(g, 12); g.beginPath(); g.arc(x + 15 * look, 102, 18, 0, 7); g.fillStyle = INK; g.fill(); }
    if (mad) { g.beginPath(); g.moveTo(x + s * 50, 22); g.lineTo(x - s * 38, 54); ink(g, 19); }
  }
  g.beginPath(); g.arc(200, 158, 19, 0, 7); g.fillStyle = "#ffe45a"; g.fill(); ink(g, 10);
  if (mood === "shout") { g.beginPath(); g.ellipse(200, 232, 54, 46, 0, 0, 7); g.fillStyle = "#7a1c34"; g.fill(); ink(g, 13); g.beginPath(); g.ellipse(200, 258, 30, 15, 0, 0, 7); g.fillStyle = "#ff7a8a"; g.fill(); }
  else { g.beginPath(); if (mad) { g.moveTo(148, 244); g.quadraticCurveTo(200, 200, 252, 244); } else if (mood === "smug") { g.moveTo(150, 216); g.quadraticCurveTo(216, 250, 258, 198); } else { g.moveTo(152, 214); g.quadraticCurveTo(200, 250, 248, 214); } ink(g, 14); }
};
/** 800 x 800: a brain with arms, glasses and a red phone at its ear. open 0..1 = mouth */
export const fxBrain = (p: Pen, open = 0, happy = false) => {
  const g = p.g, bumps: [number, number, number][] = [[250, 300, 120], [360, 215, 125], [490, 220, 125], [590, 310, 118], [600, 430, 105], [500, 500, 110], [330, 500, 112], [225, 420, 105]];
  const arm = (a: number[], b: number[], c: number[]) => { for (const [w, k] of [[54, INK], [28, "#ff9ab4"]] as [number, string][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.strokeStyle = k; g.lineWidth = w; g.lineCap = "round"; g.stroke(); } };
  arm([600, 470], [780, 520], [700, 360]); if (happy) arm([210, 460], [60, 420], [90, 230]); else arm([210, 460], [80, 560], [190, 620]);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(410 + s * 75, 570); g.lineTo(410 + s * 85, 730); g.strokeStyle = INK; g.lineWidth = 46; g.stroke(); g.strokeStyle = "#ff9ab4"; g.lineWidth = 22; g.stroke(); g.beginPath(); g.ellipse(410 + s * 105, 745, 62, 30, 0, 0, 7); g.fillStyle = "#3a5ac0"; g.fill(); ink(g, 14); }
  for (const [x, y, r] of bumps) { g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fillStyle = INK; g.fill(); } for (const [x, y, r] of bumps) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#ff9ab4"; g.fill(); } g.beginPath(); g.ellipse(415, 370, 200, 160, 0, 0, 7); g.fill();
  for (const [x, y, r, a] of [[300, 240, 60, 3.4], [430, 190, 62, 3.6], [545, 255, 60, 4], [235, 350, 50, 2.4], [600, 370, 46, 5.2], [380, 275, 44, 0.6]]) { g.beginPath(); g.arc(x, y, r, a, a + 2.1); g.strokeStyle = "#d8567e"; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(410 + s * 78, 375, 58, 0, 7); g.fillStyle = "#fff"; g.fill(); ink(g, 15); g.beginPath(); g.arc(410 + s * 78 + 12, 380, 21, 0, 7); g.fillStyle = INK; g.fill(); } g.beginPath(); g.moveTo(390, 370); g.lineTo(430, 370); ink(g, 13);
  g.beginPath(); if (open > 0.1) { g.ellipse(410, 490, 52, 16 + 38 * open, 0, 0, 7); g.fillStyle = "#7a1c34"; g.fill(); } else { g.moveTo(360, 480); g.quadraticCurveTo(410, 515, 460, 480); } ink(g, 14);
  g.save(); g.translate(690, 335); g.rotate(0.12); g.beginPath(); g.roundRect(-26, -130, 52, 260, 26); g.fillStyle = "#e0384a"; g.fill(); ink(g, 15); for (const y of [-118, 62]) { g.beginPath(); g.roundRect(-62, y, 66, 62, 20); g.fillStyle = "#e0384a"; g.fill(); ink(g, 14); } g.restore();
  g.beginPath(); g.arc(716, 372, 36, 0, 7); g.fillStyle = "#ff9ab4"; g.fill(); ink(g, 13);
};
/** 440 x 230: one hundred dollar bill (toy money) */
export const fxBill = (p: Pen) => {
  const g = p.g; g.beginPath(); g.roundRect(14, 14, 412, 202, 18); g.fillStyle = "#8fd08a"; g.fill(); ink(g, 15); g.strokeStyle = "#3f8a4a"; g.lineWidth = 8; g.strokeRect(40, 40, 360, 150);
  g.beginPath(); g.ellipse(220, 115, 112, 62, 0, 0, 7); g.fillStyle = "#e4f7d6"; g.fill(); g.stroke(); g.fillStyle = "#2f6a3a"; g.font = `900 76px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("100", 220, 120);
};
/** 240 x 280 SOFT card: red print of a slap */
export const fxPalm = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(226,40,50,.82)"; g.strokeStyle = "rgba(226,40,50,.82)"; g.lineCap = "round"; g.beginPath(); g.ellipse(125, 190, 54, 58, 0, 0, 7); g.fill(); g.lineWidth = 27; for (const [x, y, a, b] of [[88, 140, 66, 62], [114, 130, 106, 34], [141, 130, 150, 38], [166, 146, 192, 72], [78, 200, 30, 156]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); } };
