// Simplified national / org flags drawn on a canvas (any size, 3:2 looks right). Used on flag poles (worldmap/flagpole.ts)
// and as 2D cards (fxFlag). Our own simplified drawings, no emblems beyond simple shapes.
import { Pen, INK } from "./people";
import { COUNTRIES } from "../environments/worldmap/countries";

export type FlagCode = "FRA" | "DEU" | "POL" | "GBR" | "KOR_N" | "KOR_S" | "KOR_U" | "USA" | "SOV" | "UN" | "IND" | "WHITE";
type G = CanvasRenderingContext2D;

const bands = (g: G, w: number, h: number, cols: string[], vertical: boolean) =>
  cols.forEach((c, i) => { g.fillStyle = c; if (vertical) g.fillRect((i * w) / cols.length, 0, w / cols.length + 1, h); else g.fillRect(0, (i * h) / cols.length, w, h / cols.length + 1); });

const star = (g: G, cx: number, cy: number, r: number, fill: string) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = fill; g.fill();
};

/** Korean peninsula silhouette (from the map data) fitted into a box */
const peninsula = (g: G, x: number, y: number, w: number, h: number, fill: string) => {
  const rings = [...(COUNTRIES.KOR ?? []), ...(COUNTRIES.PRK ?? [])];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const r of rings) for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
  const k = Math.min(w / (x1 - x0), h / (y1 - y0)), ox = x + (w - (x1 - x0) * k) / 2, oy = y + (h - (y1 - y0) * k) / 2;
  g.fillStyle = fill;
  for (const r of rings) { g.beginPath(); for (let i = 0; i < r.length; i += 2) g.lineTo(ox + (r[i] - x0) * k, oy + (y1 - r[i + 1]) * k); g.closePath(); g.fill(); }
};

/** paint flag `code` into the rectangle 0,0,w,h of g */
export const paintFlag = (g: G, code: FlagCode, w: number, h: number) => {
  g.save();
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  switch (code) {
    case "FRA": bands(g, w, h, ["#2b4fa8", "#ffffff", "#e0353d"], true); break;
    case "DEU": bands(g, w, h, ["#1d1d1f", "#dd2a2a", "#f5c400"], false); break;
    case "POL": bands(g, w, h, ["#ffffff", "#dc2a45"], false); break;
    case "IND": bands(g, w, h, ["#f39a33", "#ffffff", "#1f8a3a"], false); g.strokeStyle = "#1f3a93"; g.lineWidth = h * 0.03; g.beginPath(); g.arc(w / 2, h / 2, h * 0.12, 0, 7); g.stroke(); break;
    case "WHITE": g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); break;
    case "GBR": {
      g.fillStyle = "#1f3f8f"; g.fillRect(0, 0, w, h);
      const diag = (lw: number, c: string) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); };
      diag(h * 0.2, "#ffffff"); diag(h * 0.07, "#d8303b");
      g.fillStyle = "#ffffff"; g.fillRect(w / 2 - h * 0.17, 0, h * 0.34, h); g.fillRect(0, h / 2 - h * 0.17, w, h * 0.34);
      g.fillStyle = "#d8303b"; g.fillRect(w / 2 - h * 0.1, 0, h * 0.2, h); g.fillRect(0, h / 2 - h * 0.1, w, h * 0.2);
      break;
    }
    case "USA": {
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c8323c"; g.fillRect(0, (i * h) / 13, w, h / 13 + 1); }
      g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, w * 0.42, (h * 7) / 13);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) star(g, w * 0.42 * (c + 0.5 + (r % 2) * 0.25) / 6.3, ((h * 7) / 13) * (r + 0.6) / 5.2, h * 0.032, "#ffffff");
      break;
    }
    case "SOV": {
      g.fillStyle = "#cc2229"; g.fillRect(0, 0, w, h);
      const s = h * 0.16, cx = w * 0.17, cy = h * 0.34, lw = h * 0.035;
      g.strokeStyle = "#f5c400"; g.lineWidth = lw; g.lineCap = "round";
      g.beginPath(); g.arc(cx, cy, s * 0.8, Math.PI * 0.85, Math.PI * 2.25); g.stroke();      // sickle
      g.beginPath(); g.moveTo(cx - s * 0.6, cy + s * 0.75); g.lineTo(cx + s * 0.45, cy - s * 0.35); g.stroke(); // hammer handle
      g.lineWidth = lw * 1.6; g.beginPath(); g.moveTo(cx + s * 0.15, cy - s * 0.7); g.lineTo(cx + s * 0.75, cy - s * 0.05); g.stroke(); // hammer head
      g.lineCap = "butt"; star(g, cx, h * 0.12, h * 0.06, "#f5c400");
      break;
    }
    case "UN": {
      g.fillStyle = "#4d8fe0"; g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, r = h * 0.28;
      g.strokeStyle = "#ffffff"; g.lineWidth = h * 0.025;
      for (const k of [1, 0.66, 0.33]) { g.beginPath(); g.arc(cx, cy, r * k, 0, 7); g.stroke(); }
      for (let i = 0; i < 4; i++) { g.beginPath(); const a = (i * Math.PI) / 4; g.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }
      for (const s of [-1, 1]) { g.beginPath(); g.arc(cx, cy, r * 1.3, Math.PI / 2 + s * 0.3, Math.PI / 2 + s * 1.9, s < 0); g.stroke(); } // laurel arcs
      break;
    }
    case "KOR_S": {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, r = h * 0.25;
      g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.arc(cx + r / 2, cy, r / 2, Math.PI, 0, true); g.arc(cx - r / 2, cy, r / 2, 0, Math.PI); g.fill();
      g.fillStyle = "#0047a0"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI); g.arc(cx - r / 2, cy, r / 2, Math.PI, 0, true); g.arc(cx + r / 2, cy, r / 2, 0, Math.PI); g.fill();
      g.fillStyle = INK;
      for (const [dx, dy, rot] of [[-1, -1, 0.98], [1, -1, -0.98], [-1, 1, -0.98], [1, 1, 0.98]]) {
        g.save(); g.translate(cx + dx * w * 0.3, cy + dy * h * 0.3); g.rotate(rot);
        for (let k = -1; k <= 1; k++) g.fillRect(-h * 0.08, k * h * 0.04 - h * 0.012, h * 0.16, h * 0.024);
        g.restore();
      }
      break;
    }
    case "KOR_N": {
      g.fillStyle = "#024fa2"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffffff"; g.fillRect(0, h * 0.17, w, h * 0.66);
      g.fillStyle = "#ed1c27"; g.fillRect(0, h * 0.21, w, h * 0.58);
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w * 0.36, h / 2, h * 0.2, 0, 7); g.fill();
      star(g, w * 0.36, h / 2 + h * 0.02, h * 0.18, "#ed1c27");
      break;
    }
    case "KOR_U": g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); peninsula(g, w * 0.3, h * 0.12, w * 0.4, h * 0.76, "#5aa0e0"); break;
  }
  g.restore();
};

/** flag as a 2D card (600 x 400): waving outline in ink */
export const fxFlag = (p: Pen, code: FlagCode) => {
  const g = p.g;
  g.save(); g.translate(30, 30); paintFlag(g, code, 540, 340); g.restore();
  g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeRect(30, 30, 540, 340);
};
