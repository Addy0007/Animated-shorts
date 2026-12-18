// Plant-people kit (photosynthesis short): green skin, leaf wings, a smug sun, a battery meter, a receipt, rain / snow bits.
import { Pen, INK, Outfit } from "./people";

export const GREEN = "#86d06a";
export const greenOf = (o: Outfit): Outfit => ({ ...o, skin: GREEN });

const leafPts = (bx: number, by: number, tx: number, ty: number, w: number): [number, number][] => {
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, up: [number, number][] = [], dn: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, k = Math.sin(Math.PI * Math.pow(u, 0.8)) * w, cx = bx + dx * u + ny * 0 , cy = by + dy * u;
    up.push([cx + nx * k, cy + ny * k]); dn.push([cx - nx * k * 0.75, cy - ny * k * 0.75]);
  }
  return [...up, ...dn.reverse()];
};

/** pair of big leaf blades from the shoulders, canvas 800 x 500, pivot (400, 380); droop 0 = spread up, 1 = hanging limp */
export const fxLeafWings = (p: Pen, droop = 0, col = "#4fae3a") => {
  for (const s of [-1, 1]) {
    const bx = 400 + s * 18, by = 380, tx = 400 + s * (340 - 60 * droop), ty = 380 - 290 * (1 - droop) + 150 * droop;
    p.poly(leafPts(bx, by, tx, ty, 84), col, 12);
    p.stroke([[bx, by], [bx + (tx - bx) * 0.92, by + (ty - by) * 0.92]], 8, "#a8e88a");
    for (const u of [0.35, 0.6]) {
      const mx = bx + (tx - bx) * u, my = by + (ty - by) * u;
      p.stroke([[mx, my], [mx + s * 34, my - 26 * (1 - droop) + 18 * droop]], 5, "#a8e88a");
    }
  }
};

/** one loose leaf (300 x 300) */
export const fxLeaf = (p: Pen, col = "#4fae3a") => { p.poly(leafPts(60, 240, 240, 60, 56), col, 10); p.stroke([[60, 240], [225, 75]], 6, "#a8e88a"); };

/** smug sun, 400 x 400; cool = sunglasses */
export const fxSun = (p: Pen, cool = false) => {
  const g = p.g;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.line([[200 + Math.cos(a) * 112, 200 + Math.sin(a) * 112], [200 + Math.cos(a) * 168, 200 + Math.sin(a) * 168]], "#ffb703", 16); }
  p.ell(200, 200, 98, 98, "#ffd23f", 14);
  if (cool) {
    p.poly([[110, 175], [190, 175], [186, 215], [150, 225], [114, 212]], INK, 6); p.poly([[210, 175], [290, 175], [286, 212], [250, 225], [214, 215]], INK, 6);
    p.stroke([[190, 182], [210, 182]], 8, INK);
  } else for (const s of [-1, 1]) { p.ell(200 + s * 38, 185, 13, 17, "#ffffff", 6); p.dot(200 + s * 38, 187, 7); }
  p.arc(200, 225, 42, 24, 20, 160, 9);
  g.lineCap = "round";
};

/** battery meter, 600 x 300; pct 0..1 fills it, label drawn big in the middle */
export const fxBattery = (p: Pen, pct: number, label: string, col?: string) => {
  const g = p.g, c = col ?? (pct < 0.25 ? "#e2453c" : "#4fae3a");
  p.poly([[552, 105], [592, 105], [592, 195], [552, 195]], "#ffffff", 14);
  p.poly([[30, 40], [552, 40], [552, 260], [30, 260]], "#ffffff", 16);
  if (pct > 0) p.poly([[48, 58], [48 + Math.max(20, 486 * pct), 58], [48 + Math.max(20, 486 * pct), 242], [48, 242]], c, 0);
  g.lineJoin = "round"; g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(label, 300, 154); g.fillStyle = "#ffffff"; g.fillText(label, 300, 154);
};

/** till receipt, 400 x 560 */
export const fxReceipt = (p: Pen, lines: string[]) => {
  const g = p.g, zig: [number, number][] = [];
  for (let i = 0; i <= 10; i++) zig.push([30 + i * 34, i % 2 ? 530 : 500]);
  p.poly([[30, 20], [370, 20], ...zig.reverse()], "#fffdf2", 12);
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = INK;
  lines.forEach((l, i) => { g.font = `${i === lines.length - 1 ? 900 : 700} ${i === lines.length - 1 ? 64 : 40}px Arial`; g.fillText(l, 60, 80 + i * 78); });
};

/** red cross (300 x 300) */
export const fxCross = (p: Pen) => { p.line([[60, 60], [240, 240]], "#e2453c", 44); p.line([[240, 60], [60, 240]], "#e2453c", 44); };

/** rain streak (40 x 200) / snow flake (60 x 60) */
export const fxDrop = (p: Pen) => { p.stroke([[20, 20], [14, 180]], 9, "#4f8fd8"); };
export const fxFlake = (p: Pen) => { p.ell(30, 30, 20, 20, "#ffffff", 3); };
