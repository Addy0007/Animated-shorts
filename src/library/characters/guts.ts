// Inside the belly + bathroom: a toilet with feelings, round body cells (old blood, dead gut cells), suitcases, the truck that takes
// the toilet away, a huge pair of eyes that turn yellow. First used: absorb-everything.
import { Pen, INK } from "./people";
type P2 = [number, number];
const ink = (g: CanvasRenderingContext2D, w = 15) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const mix = (a: string, b: string, u: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, "0")).join("");
export const mixHex = mix;

/** 500 x 640 toilet, front view, with a face on the tank. look -1..1 */
export const fxToilet = (p: Pen, mood: "happy" | "worried" | "sad" = "happy", look = 0) => {
  const g = p.g, W = "#fbfdff", S = "#cfdcec", rr = (x: number, y: number, w: number, h: number, r: number, c: string, l = 16) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (l) ink(g, l); };
  rr(175, 500, 150, 120, 20, S); rr(85, 60, 330, 260, 34, W); g.fillStyle = S; g.fillRect(372, 90, 32, 205); rr(65, 26, 370, 56, 22, W); rr(330, 104, 62, 20, 10, "#f2c84a", 9);
  g.beginPath(); g.moveTo(80, 372); g.bezierCurveTo(80, 560, 170, 590, 250, 590); g.bezierCurveTo(330, 590, 420, 560, 420, 372); g.closePath(); g.fillStyle = W; g.fill(); ink(g, 16);
  g.beginPath(); g.moveTo(392, 400); g.bezierCurveTo(388, 520, 330, 566, 262, 572); g.lineWidth = 20; g.strokeStyle = S; g.stroke();
  p.ell(250, 364, 190, 56, W, 16); p.ell(250, 364, 126, 31, "#6fc8ee", 13); p.ell(215, 357, 34, 8, "#d8f4ff", 0);
  for (const s of [-1, 1]) { const x = 250 + s * 62; p.ell(x, 182, 31, 35, "#ffffff", 10); p.dot(x + look * 12, mood === "sad" ? 194 : 185, 15); p.ell(250 + s * 112, 226, 22, 13, "rgba(255,110,130,.5)", 0);
    if (mood !== "happy") p.stroke([[x - 28, 128 + (s < 0 ? 18 : 0)], [x + 28, 128 + (s < 0 ? 0 : 18)]], 12); }
  if (mood === "happy") p.arc(250, 222, 42, 34, 15, 165, 12); else if (mood === "worried") p.ell(250, 252, 18, 20, "#5a1e28", 9); else { p.arc(250, 276, 38, 30, 200, 340, 12); g.beginPath(); g.moveTo(314, 218); g.bezierCurveTo(340, 262, 332, 288, 314, 288); g.bezierCurveTo(296, 288, 288, 262, 314, 218); g.fillStyle = "#58b8f0"; g.fill(); ink(g, 8); }
};
export type CellOpts = { c?: string; mood?: "happy" | "tired" | "dead" | "panic" | "proud"; look?: number; stache?: boolean; hat?: string; cane?: boolean; suitcase?: string; halo?: boolean; /** pressed flat 0..1 */ squash?: number };
/** 600 x 640 round body cell with a dimple, legs and maybe luggage */
export const cell = (p: Pen, o: CellOpts = {}) => {
  const g = p.g, c = o.c ?? "#d8323a", q = o.squash ?? 0, rx = 178 * (1 - 0.14 * q), ry = 168 * (1 + 0.12 * q), cx = 290, cy = 330, m = o.mood ?? "happy", L = (o.look ?? 0) * 15;
  for (const s of [-1, 1]) { p.stroke([[cx + s * 62, 470], [cx + s * 66, 590]], 26); p.ell(cx + s * 78, 600, 40, 20, INK, 0); }
  if (o.cane) { p.line([[92, 604], [92, 400], [70, 372], [44, 392]], "#a8683a", 15); p.stroke([[130, 372], [94, 410]], 24); }
  else p.stroke([[cx - 160, 360], [cx - 205, 430]], 24);
  p.stroke([[cx + 160, 360], [492, 440]], 24);
  p.ell(cx, cy, rx, ry, c, 0); const gr = g.createRadialGradient(cx - 60, cy - 80, 20, cx, cy, 190); gr.addColorStop(0, "rgba(255,255,255,.5)"); gr.addColorStop(0.45, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(50,0,50,.34)"); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = gr; g.fill(); ink(g, 17);
  p.ell(cx, cy + 2, 122, 108, "rgba(60,0,30,.13)", 0);
  for (const s of [-1, 1]) { const x = cx + s * 56;
    if (m === "dead") { p.stroke([[x - 20, 290], [x + 20, 330]], 12); p.stroke([[x + 20, 290], [x - 20, 330]], 12); }
    else if (m === "proud") p.arc(x, 318, 25, 24, 200, 340, 12);
    else { p.ell(x, 308, 34, m === "panic" ? 44 : 35, "#ffffff", 9); p.dot(x + L, 312, m === "panic" ? 11 : 15); if (m === "tired") { g.beginPath(); g.ellipse(x, 308, 36, 37, 0, Math.PI, 0); g.closePath(); g.fillStyle = mix(c.length === 7 ? c : "#d8323a", "#2a0a20", 0.22); g.fill(); ink(g, 9); } }
    if (m === "panic") p.stroke([[x - 26, 246 + (s < 0 ? 16 : 0)], [x + 26, 246 + (s < 0 ? 0 : 16)]], 12); p.ell(cx + s * 108, 366, 24, 14, "rgba(255,120,130,.45)", 0); }
  if (m === "panic") p.ell(cx, 396, 32, 30, "#5a1e28", 10); else if (m === "dead") p.stroke([[cx - 30, 392], [cx - 10, 384], [cx + 10, 394], [cx + 30, 386]], 11); else p.arc(cx, 372, 38, 28, 15, 165, 12);
  if (o.stache) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, 362); g.quadraticCurveTo(cx + s * 50, 336, cx + s * 96, 384); g.quadraticCurveTo(cx + s * 44, 396, cx, 376); g.closePath(); g.fillStyle = "#f4efe8"; g.fill(); ink(g, 9); }
  if (o.hat) { p.ell(cx, 178, 152, 26, o.hat, 15); g.beginPath(); g.moveTo(cx - 98, 172); g.bezierCurveTo(cx - 98, 40, cx + 98, 40, cx + 98, 172); g.closePath(); g.fillStyle = o.hat; g.fill(); ink(g, 15); g.fillStyle = "rgba(255,230,190,.55)"; g.fillRect(cx - 92, 138, 184, 22); }
  if (o.halo) { p.arc(cx, 112, 88, 24, 0, 360, 30); p.arc(cx, 112, 88, 24, 0, 360, 13, "#ffe98a"); }
  if (o.suitcase) fxCase(p, o.suitcase, 424, 440);
};
/** suitcase 150 x 130 with its handle at x + 70, y (drawn into any card) */
export const fxCase = (p: Pen, c = "#a8683a", x = 0, y = 0) => { const g = p.g; p.arc(x + 70, y + 26, 30, 28, 180, 360, 13); g.beginPath(); g.roundRect(x, y + 26, 142, 108, 16); g.fillStyle = c; g.fill(); ink(g, 13); g.fillStyle = "rgba(255,240,200,.75)"; g.fillRect(x + 26, y + 33, 13, 94); g.fillRect(x + 102, y + 33, 13, 94); };
/** 900 x 760 pick-up truck from behind, empty bed: put the toilet card right in front of it, a bit higher */
export const fxTruck = (p: Pen, c = "#3f7fc4") => {
  const g = p.g, rr = (x: number, y: number, w: number, h: number, r: number, f: string, l = 18) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (l) ink(g, l); };
  for (const x of [110, 660]) rr(x, 560, 130, 180, 34, "#2a2634"); rr(170, 40, 560, 380, 70, c); rr(225, 95, 450, 190, 34, "#a8dcf4"); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.moveTo(300, 104); g.lineTo(380, 104); g.lineTo(310, 276); g.lineTo(240, 276); g.fill();
  rr(70, 400, 760, 230, 26, c); rr(150, 440, 600, 130, 16, mix(c, "#12203c", 0.25), 11); for (const x of [88, 758]) rr(x, 440, 54, 92, 12, "#ff5a4a", 11); rr(50, 606, 800, 52, 20, "#e8ecf2"); rr(350, 590, 200, 84, 12, "#fff6d6", 12);
  g.font = `900 52px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText("BYE", 450, 636);
};
/** 1080 x 1920 full frame: the kid's eyes, huge. y 0..1 = how yellow the whites are, look -1..1 */
export const fxBigEyes = (p: Pen, y = 0, look = 0, skin = "#ffe7c8") => {
  const g = p.g; g.fillStyle = skin; g.fillRect(0, 0, 1080, 1920); const sh = g.createLinearGradient(0, 300, 0, 620); sh.addColorStop(0, "rgba(150,60,60,.45)"); sh.addColorStop(1, "rgba(150,60,60,0)"); g.fillStyle = sh; g.fillRect(0, 300, 1080, 400);
  g.beginPath(); g.moveTo(-40, -40); g.lineTo(1120, -40); g.lineTo(1120, 300); g.quadraticCurveTo(540, 470, -40, 300); g.closePath(); g.fillStyle = "#d8323a"; g.fill(); ink(g, 30); g.beginPath(); g.moveTo(-40, 210); g.quadraticCurveTo(540, 370, 1120, 210); ink(g, 14);
  for (const s of [-1, 1]) { const x = 540 + s * 245;
    p.stroke([[x - 130, 540 + (s < 0 ? 60 : 0)], [x, 510], [x + 130, 540 + (s < 0 ? 0 : 60)]], 46, "#4a2c20");
    g.beginPath(); g.ellipse(x, 850, 208, 236, 0, 0, 7); g.fillStyle = mix("#ffffff", "#ffd21f", y); g.fill(); g.save(); g.clip(); const r = g.createRadialGradient(x, 850, 90, x, 850, 240); r.addColorStop(0, "rgba(220,130,0,0)"); r.addColorStop(1, `rgba(214,120,0,${0.55 * y})`); g.fillStyle = r; g.fillRect(x - 240, 600, 480, 500); g.restore(); g.beginPath(); g.ellipse(x, 850, 208, 236, 0, 0, 7); ink(g, 28);
    p.dot(x + look * 60, 868, 92); p.dot(x + look * 60 - 30, 832, 27, "#ffffff"); p.dot(x + look * 60 + 34, 900, 13, "#ffffff"); p.ell(540 + s * 400, 1190, 110, 58, "rgba(255,110,110,.3)", 0); }
  p.ell(540, 1135, 62, 40, "rgba(190,90,70,.42)", 0); p.ell(540, 1640, 150, 120, "#5a1e28", 26); p.ell(540, 1715, 84, 40, "#e8646a", 0);
};
/** 300 x 500 full milk bottle, never opened */
export const fxBottle = (p: Pen) => { const g = p.g; g.beginPath(); g.roundRect(50, 170, 200, 310, 46); g.fillStyle = "#ffffff"; g.fill(); ink(g, 17); g.fillStyle = "#dfeaf6"; g.fillRect(212, 205, 24, 240); for (let i = 0; i < 4; i++) p.stroke([[66, 245 + i * 52], [112, 245 + i * 52]], 9, "#6aa8dc"); g.beginPath(); g.roundRect(42, 122, 216, 62, 16); g.fillStyle = "#ff8ab0"; g.fill(); ink(g, 16); g.beginPath(); g.moveTo(92, 122); g.bezierCurveTo(98, 80, 126, 84, 126, 44); g.bezierCurveTo(126, 14, 174, 14, 174, 44); g.bezierCurveTo(174, 84, 202, 80, 208, 122); g.closePath(); g.fillStyle = "#f2c890"; g.fill(); ink(g, 15); };
/** soft round glow, 400 x 400 (soft card) */
export const fxAura = (p: Pen, c = "255,214,70", k = 0.9) => { const g = p.g, r = g.createRadialGradient(200, 200, 10, 200, 200, 196); r.addColorStop(0, `rgba(255,255,230,${k})`); r.addColorStop(0.35, `rgba(${c},${k * 0.75})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 400, 400); };
/** 500 x 640 dashed outline where the toilet used to be */
export const fxNoToilet = (p: Pen) => { const g = p.g; g.setLineDash([42, 28]); for (const [w, c] of [[26, INK], [13, "#ffffff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.beginPath(); g.roundRect(85, 50, 330, 260, 34); g.stroke(); g.beginPath(); g.moveTo(70, 350); g.bezierCurveTo(70, 560, 170, 600, 250, 600); g.bezierCurveTo(330, 600, 430, 560, 430, 350); g.closePath(); g.stroke(); } g.setLineDash([]); };
export const crumb = (p: Pen, k = 0) => p.poly(([[30, 60], [70, 22], [122, 40], [128, 96], [74, 128]] as P2[]), ["#f0ae58", "#6fc04a", "#e2453c", "#ffd23a", "#a8683a"][k % 5], 13);
