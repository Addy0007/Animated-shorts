// 1950s props + a modern tablet: newspaper with a "call Santa" ad (typo circle), rotary phone (any colour, ringing,
// handset lifted), radar scope (sweep + blip), tablet with a live Santa-tracker map. First used: santa-hotline.
import { Pen, INK } from "./people";
import { paintMap } from "../environments/worldmap/map";

const font = (g: CanvasRenderingContext2D, px: number, w = 900, fam = "Arial Black, Arial") => { g.font = `${w} ${px}px ${fam}`; };
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col = INK, w = 900, fam?: string) => {
  font(g, px, w, fam); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const lines = (g: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22) => {
  g.fillStyle = "#9a948a"; for (let i = 0; i < n; i++) g.fillRect(x, y + i * gap, w * (i % 5 === 4 ? 0.6 : 1), 8);
};

/** newspaper page 800 x 1000; circle 0..1 draws a red ring round the phone number, typo 0..1 strikes one digit */
export const fxNews = (p: Pen, circle = 0, typo = 0, number = "ME 2-6681") => {
  const g = p.g;
  g.fillStyle = "#f3ecd8"; g.fillRect(10, 10, 780, 980); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(10, 10, 780, 980);
  text(g, "THE EVENING GAZETTE", 400, 80, 62, INK, 900, "Georgia, serif");
  g.fillStyle = INK; g.fillRect(40, 125, 720, 6); g.fillRect(40, 140, 720, 2);
  text(g, "DECEMBER 1955", 400, 162, 22, "#5a554c", 700, "Georgia, serif");
  text(g, "SNOW FOR THE HOLIDAYS", 400, 215, 44, INK, 900, "Georgia, serif");
  lines(g, 40, 260, 330, 8); lines(g, 410, 260, 350, 8);
  lines(g, 40, 450, 300, 20);
  // the ad
  const ax = 360, ay = 440, aw = 400, ah = 520;
  g.fillStyle = "#fffaf0"; g.fillRect(ax, ay, aw, ah); g.lineWidth = 8; g.setLineDash([18, 10]); g.strokeRect(ax, ay, aw, ah); g.setLineDash([]);
  text(g, "KIDS!", ax + aw / 2, ay + 60, 64, "#c8202c");
  text(g, "CALL SANTA", ax + aw / 2, ay + 130, 50, INK);
  text(g, "ON HIS PRIVATE PHONE", ax + aw / 2, ay + 180, 24, "#5a554c", 700);
  // Santa face
  const cx = ax + aw / 2, cy = ay + 290;
  g.fillStyle = "#f6f3ee"; g.beginPath(); g.arc(cx, cy + 28, 62, 0, Math.PI); g.fill(); g.lineWidth = 5; g.stroke();
  g.fillStyle = "#f5c9a0"; g.beginPath(); g.arc(cx, cy, 46, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#c8202c"; g.beginPath(); g.moveTo(cx - 52, cy - 22); g.lineTo(cx + 60, cy - 70); g.lineTo(cx + 52, cy - 22); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f6f3ee"; g.fillRect(cx - 56, cy - 30, 112, 18); g.strokeRect(cx - 56, cy - 30, 112, 18);
  g.fillStyle = INK; g.beginPath(); g.arc(cx - 16, cy - 2, 5, 0, 7); g.arc(cx + 16, cy - 2, 5, 0, 7); g.fill();
  const ny = ay + 440;
  text(g, number, cx, ny, 56, INK);
  if (circle > 0) {
    g.strokeStyle = "#e8202c"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath();
    g.ellipse(cx, ny, 190, 52, -0.06, -Math.PI * 0.9, -Math.PI * 0.9 + Math.PI * 2.1 * Math.min(1, circle)); g.stroke();
  }
  if (typo > 0) {
    font(g, 56); const w = g.measureText(number).width, lx = cx + w / 2 - 22;
    g.strokeStyle = "#e8202c"; g.lineWidth = 10; g.beginPath(); g.moveTo(lx - 22, ny + 24); g.lineTo(lx - 22 + 48 * Math.min(1, typo), ny + 24 - 50 * Math.min(1, typo)); g.stroke();
  }
};

/** rotary desk phone 500 x 400: body colour, ring 0..1 (rattle), lifted = handset gone */
export const fxRotary = (p: Pen, col = "#2a2a30", ring = 0, lifted = false) => {
  const g = p.g, j = ring > 0 ? Math.sin(ring * Math.PI * 12) * 10 : 0;
  g.save(); g.translate(j, 0); g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = "round";
  g.fillStyle = col; g.beginPath(); g.moveTo(80, 360); g.lineTo(420, 360); g.lineTo(380, 190); g.lineTo(120, 190); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f3ecd8"; g.beginPath(); g.arc(250, 285, 62, 0, 7); g.fill(); g.stroke();
  g.fillStyle = col; for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.2 - i * 0.5; g.beginPath(); g.arc(250 + Math.cos(a) * 42, 285 + Math.sin(a) * 42, 10, 0, 7); g.fill(); }
  g.fillStyle = "#e8e2cc"; g.beginPath(); g.arc(250, 285, 16, 0, 7); g.fill(); g.stroke();
  for (const x of [150, 350]) { g.fillStyle = col; g.fillRect(x - 18, 160, 36, 40); g.strokeRect(x - 18, 160, 36, 40); }
  if (!lifted) {
    const dy = ring > 0 ? -Math.abs(Math.sin(ring * Math.PI * 12)) * 14 : 0;
    g.fillStyle = col; g.beginPath(); g.moveTo(90, 150 + dy); g.quadraticCurveTo(250, 80 + dy, 410, 150 + dy); g.lineTo(420, 110 + dy); g.quadraticCurveTo(250, 40 + dy, 80, 110 + dy); g.closePath(); g.fill(); g.stroke();
    for (const x of [100, 400]) { g.beginPath(); g.ellipse(x, 135 + dy, 40, 28, 0, 0, 7); g.fill(); g.stroke(); }
  }
  if (ring > 0) { g.strokeStyle = "#ffd84a"; g.lineWidth = 9; for (const s of [-1, 1]) for (const r of [60, 95]) { g.beginPath(); g.arc(250 + s * 200, 120, r * 0.5, s > 0 ? -0.9 : Math.PI - 0.9 + 0 , s > 0 ? 0.9 : Math.PI + 0.9); g.stroke(); } }
  g.restore();
};

/** a handset alone (300 x 160) to put in a character's hand */
export const fxHandset = (p: Pen, col = "#2a2a30") => {
  const g = p.g; g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = col;
  g.beginPath(); g.moveTo(40, 110); g.quadraticCurveTo(150, 40, 260, 110); g.lineTo(270, 75); g.quadraticCurveTo(150, 0, 30, 75); g.closePath(); g.fill(); g.stroke();
  for (const x of [45, 255]) { g.beginPath(); g.ellipse(x, 100, 36, 26, 0, 0, 7); g.fill(); g.stroke(); }
};

/** radar scope 600 x 600: sweep angle a (rad), blip 0..1 shows a little sleigh at (bx, by) in -1..1 */
export const fxRadar = (p: Pen, a: number, blip = 0, bx = 0.35, by = -0.3) => {
  const g = p.g, c = 300, R = 270;
  g.fillStyle = "#2e3a34"; g.beginPath(); g.arc(c, c, R + 24, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#0b2a16"; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
  g.strokeStyle = "#2fbf5a88"; g.lineWidth = 3; for (const r of [0.33, 0.66, 1]) { g.beginPath(); g.arc(c, c, R * r, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(c - R, c); g.lineTo(c + R, c); g.moveTo(c, c - R); g.lineTo(c, c + R); g.stroke();
  for (let i = 0; i < 24; i++) { const u = i / 24; g.fillStyle = `rgba(80,255,130,${(0.35 * (1 - u)).toFixed(3)})`; g.beginPath(); g.moveTo(c, c); g.arc(c, c, R, a - (u + 1 / 24) * 0.9, a - u * 0.9); g.closePath(); g.fill(); }
  g.strokeStyle = "#8cffb0"; g.lineWidth = 5; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); g.stroke();
  if (blip > 0) {
    const x = c + bx * R, y = c + by * R; g.globalAlpha = Math.min(1, blip);
    g.fillStyle = "#b8ffcc"; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 18, y); g.lineTo(x + 28, y - 14); g.lineTo(x + 18, y + 10); g.lineTo(x - 26, y + 10); g.closePath(); g.fill();
    for (const dx of [40, 62]) { g.beginPath(); g.ellipse(x + dx, y - 2, 9, 6, 0, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(x + 72, y - 4, 4, 4, 0, 0, 7); g.fillStyle = "#ff6a6a"; g.fill();
    g.globalAlpha = 1;
  }
};

/** tablet 700 x 480 showing a Santa tracker: world map, dotted route, sleigh marker at route position u 0..1 */
export const fxTablet = (p: Pen, u = 0.5) => {
  const g = p.g;
  g.fillStyle = "#1e1e24"; g.beginPath(); g.roundRect(10, 10, 680, 460, 40); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.roundRect(40, 40, 620, 400, 16); g.clip(); g.translate(40, 40);
  paintMap(g, 620, 400, [-170, 180, -56, 78], (k) => (k === "ATA" ? null : "#8fd07a"), "#2f6fb8");
  const pts: [number, number][] = [[600, 200], [540, 150], [470, 130], [400, 110], [330, 120], [270, 150], [200, 130], [120, 150], [60, 160]];
  g.setLineDash([10, 10]); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]);
  const f = Math.min(pts.length - 1.001, u * (pts.length - 1)), i = Math.floor(f), k = f - i, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
  g.fillStyle = "#e8343c"; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = "#ffffff"; g.stroke();
  g.fillStyle = "#ffffffdd"; g.fillRect(0, 0, 620, 46); text(g, "SANTA TRACKER  •  LIVE", 310, 24, 26, "#c8202c");
  g.restore();
};
