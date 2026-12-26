// Space cast + sunny-day props: Sun and Moon with faces, a runaway light particle, blinking eyes in the dark, ice lolly,
// sunscreen, watering can, flower, ice block. First used: sun-vanished.
import { Pen, INK } from "./people";
type P2 = [number, number];
const W = "#ffffff";
const eyes = (p: Pen, x: number, y: number, d: number, r: number, look: P2, lid = 0) => { for (const s of [-1, 1]) { if (lid > 0.8) { p.stroke([[x + s * d - r, y], [x + s * d + r, y]], r * 0.35); continue; } p.ell(x + s * d, y, r, r * (1 - lid), W, r * 0.28); p.dot(x + s * d + look[0] * r * 0.5, y + look[1] * r * 0.5, r * 0.42); } };

/** 1000 x 1000 Sun. puff 0..1 = swelling before it pops (cheeks, wide eyes); spin turns the rays */
export const fxSunFace = (p: Pen, puff = 0, spin = 0, lid = 0) => {
  const g = p.g, R = 285 + 45 * puff;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + spin, l = (i % 2 ? 415 : 455) + 15 * puff, h = 0.15; p.poly([[500 + Math.cos(a - h) * R, 500 + Math.sin(a - h) * R], [500 + Math.cos(a) * l, 500 + Math.sin(a) * l], [500 + Math.cos(a + h) * R, 500 + Math.sin(a + h) * R]], i % 2 ? "#ff9a1f" : "#ffb82a", 16); }
  p.ell(500, 500, R, R, "#ffd23a", 0);
  const gr = g.createRadialGradient(420, 400, 40, 500, 500, R); gr.addColorStop(0, "#fff3a0"); gr.addColorStop(0.55, "#ffd53a"); gr.addColorStop(1, "#ff9f1c"); g.beginPath(); g.arc(500, 500, R, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke();
  for (const s of [-1, 1]) p.ell(500 + s * (165 + 25 * puff), 560, 46 + 34 * puff, 34 + 34 * puff, "#ff8a5a", 0);
  if (puff > 0.25) { eyes(p, 500, 445, 88, 58 + 14 * puff, [0, 0.2]); p.ell(500, 598, 30, 24 - 8 * puff, "#7a1e28", 14); }
  else { for (const s of [-1, 1]) if (lid > 0.5) p.stroke([[500 + s * 88 - 30, 455], [500 + s * 88 + 30, 455]], 16); else { p.ell(500 + s * 88, 450, 24, 36, INK, 0); p.dot(500 + s * 88 - 8, 436, 9, W); }
const m = () => { g.beginPath(); g.moveTo(420, 545); g.quadraticCurveTo(500, 562, 580, 545); g.bezierCurveTo(578, 640, 422, 640, 420, 545); g.closePath(); }; m(); g.fillStyle = "#7a1e28"; g.fill(); g.save(); g.clip(); p.ell(500, 616, 52, 28, "#e86e78", 0); g.restore(); m(); g.lineWidth = 15; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); }
};
/** where the Sun was: dashed outline, 1000 x 1000 */
export const fxGone = (p: Pen, spin = 0) => { const g = p.g; g.setLineDash([52, 44]); g.lineDashOffset = -spin * 100; g.lineWidth = 16; g.strokeStyle = "#ffe9a0"; g.beginPath(); g.arc(500, 500, 300, 0, 7); g.stroke(); g.setLineDash([]); };
/** one piece of the popped Sun, 200 x 200 */
export const fxShard = (p: Pen, k = 0) => { p.poly(k % 2 ? [[40, 60], [160, 30], [130, 160]] : [[30, 90], [100, 25], [175, 80], [120, 170]], ["#ffd23a", "#ff9a1f", "#ffe98a"][k % 3], 12); };
/** 800 x 800 Moon. mood: smug (shining) | caught (borrowed light is gone); dim 0..1 darkens it */
export const fxMoonFace = (p: Pen, mood: "smug" | "caught", dim = 0, look: P2 = [0, 0], lid = 0) => {
  const g = p.g, mixc = (a: number, b: number) => Math.round(a + (b - a) * dim), c = `rgb(${mixc(252, 92)},${mixc(244, 96)},${mixc(214, 128)})`, d = `rgb(${mixc(222, 70)},${mixc(208, 72)},${mixc(172, 104)})`;
  g.beginPath(); g.arc(400, 400, 330, 0, 7); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = d; for (const [x, y, r] of [[200, 210, 62], [600, 180, 40], [660, 480, 76], [250, 640, 58], [470, 690, 34], [130, 440, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.beginPath(); g.arc(320, 320, 420, 0, 7); g.rect(900, -100, -1000, 1000); g.globalAlpha = 0.35; g.fill("evenodd"); g.restore(); g.lineWidth = 20; g.strokeStyle = INK; g.beginPath(); g.arc(400, 400, 330, 0, 7); g.stroke();
  if (mood === "smug") { for (const s of [-1, 1]) { p.ell(400 + s * 95, 365, 40, 40, INK, 0, 0, 180); p.stroke([[400 + s * 95 - 52, 365], [400 + s * 95 + 52, 365]], 15); p.stroke([[400 + s * 60, 290 + 6 * s], [400 + s * 140, 280 + 6 * s]], 15); } p.arc(420, 470, 80, 46, 15, 150, 16); }
  else { eyes(p, 400, 365, 100, 60, look, lid); for (const s of [-1, 1]) p.stroke([[400 + s * 55, 262], [400 + s * 145, 285]], 15); const m: P2[] = []; for (let i = 0; i <= 14; i++) m.push([325 + i * 11, 508 + 9 * Math.sin(i * 1.1)]); p.stroke(m, 15); }
};
/** price-tag style label on a string, 600 x 300 */
export const fxPriceTag = (p: Pen, text: string) => { p.stroke([[20, 40], [110, 130]], 9, "#e8dcc0"); p.poly([[80, 150], [150, 60], [575, 60], [575, 240], [150, 240]], "#fff3c8", 14); p.ell(140, 150, 16, 16, INK, 0); const g = p.g; let px = 100; for (; px > 30; px -= 4) { g.font = `900 ${px}px Arial Black, Arial`; if (g.measureText(text).width < 370) break; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#d8323a"; g.fillText(text, 368, 154); };
/** little light particle falling / running down with a tail above it, 300 x 500 (soft card); panic = the last one, looking back up */
export const fxPhoton = (p: Pen, run = 0, panic = false) => {
  const g = p.g, x = 150 + 6 * Math.sin(run * 6.283), y = 345, gr = g.createLinearGradient(0, 10, 0, 340); gr.addColorStop(0, "rgba(255,210,70,0)"); gr.addColorStop(1, "rgba(255,226,110,.95)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(150, 10); g.quadraticCurveTo(x - 66, 190, x - 72, y); g.lineTo(x + 72, y); g.quadraticCurveTo(x + 66, 190, 150, 10); g.fill();
  for (const s of [-1, 1]) { const a = Math.sin(run * 6.283 + (s > 0 ? 0 : Math.PI)); p.stroke([[x + s * 30, y + 68], [x + s * 34, y + 104 - 18 * a]], 13); p.stroke([[x + s * 72, y + 6], [x + s * 112, y - 30 + (panic ? -26 : 0) + 20 * a]], 12); }
  p.ell(x, y, 82, 78, "#fff0a0", 13); eyes(p, x, y - 14, 33, 25, panic ? [0.2, -1] : [0, 0.8]);
  if (panic) p.ell(x, y + 40, 15, 18, "#7a1e28", 7); else p.arc(x, y + 24, 28, 20, 10, 170, 9);
};
/** sweat drop, 100 x 140 */
export const fxSweat = (p: Pen) => { const g = p.g; g.beginPath(); g.moveTo(50, 12); g.bezierCurveTo(62, 48, 88, 66, 88, 92); g.arc(50, 92, 38, 0, Math.PI); g.bezierCurveTo(12, 66, 38, 48, 50, 12); g.closePath(); g.fillStyle = "#7fd4ff"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); p.dot(38, 92, 9, W); };
/** soft round smoke puff, 200 x 200 (soft card) */
export const fxSmoke = (p: Pen, c = "70,52,96", a = 0.6) => { const g = p.g; for (const [x, y, r] of [[100, 104, 78], [62, 118, 50], [138, 116, 52], [104, 66, 50]]) { const q = g.createRadialGradient(x, y, r * 0.2, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 200, 200); } };
/** only the eyes, for total darkness (400 x 200); ol = outline, for eyes on a light ground */
export const fxEyesDark = (p: Pen, lid = 0, look: P2 = [0, 0], ol = 0) => { for (const s of [-1, 1]) { if (lid > 0.85) { p.stroke([[200 + s * 72 - 42, 100], [200 + s * 72 + 42, 100]], ol || 9, ol ? INK : W); continue; } p.ell(200 + s * 72, 100, 56, 56 * (1 - lid), W, ol); p.dot(200 + s * 72 + look[0] * 24, 100 + look[1] * 24, 21); } };
/** ice lolly, 300 x 600, stick end = (150, 560). melt 0..1 shrinks and drips */
export const fxLolly = (p: Pen, melt = 0, c = "#ff5a7a") => {
  p.line([[150, 380], [150, 560]], "#e8c088", 26); const h = 330 * (1 - 0.72 * melt), y = 400 - h, g = p.g; g.beginPath(); g.roundRect(65, y, 170, h, [80, 80, 26, 26]); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = "#ffd76a"; g.fillRect(60, 400 - h * 0.36, 190, h); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.roundRect(92, y + 34, 20, h * 0.5, 10); g.fill(); g.restore(); g.beginPath(); g.roundRect(65, y, 170, h, [80, 80, 26, 26]); g.lineWidth = 15; g.strokeStyle = INK; g.stroke();
  if (melt > 0.3) for (const [x, l] of [[85, 70], [205, 100]]) p.line([[x, 400], [x, 400 + l * melt]], "#ffd76a", 16);
};
/** sunscreen bottle, 300 x 500, nozzle at (150, 40); squeeze 0..1 */
export const fxSunscreen = (p: Pen, squeeze = 0) => { const w = 86 - 26 * squeeze, g = p.g; p.poly([[125, 90], [175, 90], [165, 36], [135, 36]], W, 13); p.poly([[150 - 80, 120], [230, 120], [150 + w, 290], [236, 460], [64, 460], [150 - w, 290]], "#ff9a2a", 15); g.font = "900 74px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = W; g.fillText("50", 150, 330); };
/** blob of cream that hit something, 400 x 400; u 0..1 lands */
export const fxCream = (p: Pen, u = 1) => { const pts: P2[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, r = (95 + 48 * Math.sin(a * 5 + 1) ** 2 + 20 * Math.sin(a * 3)) * (0.4 + 0.6 * u); pts.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.92]); } p.poly(pts, "#fffdf5", 12); p.ell(165, 160, 26, 15, W, 0); };
/** watering can pouring to the left, 500 x 400, handle at (330, 120) */
export const fxCan = (p: Pen, c = "#3fb0c8") => { p.line([[210, 250], [70, 120]], c, 30); p.poly([[20, 120], [96, 60], [112, 88], [52, 152]], c, 14); p.poly([[200, 150], [430, 150], [450, 350], [180, 350]], c, 15); p.arc(330, 150, 80, 92, 180, 360, 20); };
/** flower in a pot, 300 x 500; sway -1..1, frozen = ice blue */
export const fxFlower = (p: Pen, sway = 0, c = "#ff6b9a", frozen = false) => { const x = 150 + 34 * sway, lf = frozen ? "#8fd0ea" : "#4faa3e", cc = frozen ? "#c8eeff" : c; p.line([[150, 360], [150 + 10 * sway, 260], [x, 150]], lf, 16); for (const s of [-1, 1]) p.ell(150 + s * 42, 290, 40, 17, lf, 10, 0, 360, -s * 28); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + sway * 0.3; p.ell(x + Math.cos(a) * 48, 130 + Math.sin(a) * 48, 32, 32, cc, 10); } p.ell(x, 130, 30, 30, frozen ? "#eafaff" : "#ffd23a", 10); p.poly([[85, 360], [215, 360], [195, 480], [105, 480]], "#d8764a", 13); };
/** see-through block of ice to put in front of someone, 600 x 900 (use a soft card) */
export const fxIceBlock = (p: Pen) => {
  const g = p.g, path = () => { g.beginPath(); g.moveTo(70, 80); g.lineTo(300, 36); g.lineTo(520, 74); g.lineTo(556, 420); g.lineTo(534, 850); g.lineTo(280, 872); g.lineTo(54, 846); g.lineTo(38, 400); g.closePath(); };
  path(); const gr = g.createLinearGradient(0, 0, 600, 900); gr.addColorStop(0, "rgba(214,246,255,.72)"); gr.addColorStop(0.4, "rgba(120,206,246,.40)"); gr.addColorStop(1, "rgba(90,170,236,.66)"); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.42)"; for (const [x, w] of [[110, 46], [190, 18], [430, 30]]) { g.beginPath(); g.moveTo(x + 110, 0); g.lineTo(x + 110 + w, 0); g.lineTo(x - 70 + w, 900); g.lineTo(x - 70, 900); g.fill(); } g.restore(); g.lineJoin = "round"; g.lineWidth = 16; g.strokeStyle = "#eafbff"; path(); g.stroke(); g.lineWidth = 5; g.strokeStyle = INK; path(); g.stroke();
};
/** icicles hanging from an edge, 600 x 200 */
export const fxIcicles = (p: Pen, u = 1) => { for (let i = 0; i < 11; i++) { const x = 30 + i * 54, l = (70 + 90 * Math.abs(Math.sin(i * 2.7))) * u; p.poly([[x - 24, 10], [x + 24, 10], [x, 10 + l]], "#d4f2ff", 7); } };
