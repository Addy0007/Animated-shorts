// Painted textures for the Wheatbelt: dry scrub grass, stubble strip, red dirt road with ruts, wheat rows, tilled soil,
// corrugated iron, tent canvas. Same rules as paint.ts: low-contrast painted marks, the two-tone light does the modelling.
import { ctex } from "../../../engine/look/paint";

const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
};
/** draw at (x, y) and at its wrapped copies so the texture tiles */
const wrap = (S: number, x: number, y: number, m: number, fn: (x: number, y: number) => void) => {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -m && x + dx < S + m && y + dy > -m && y + dy < S + m) fn(x + dx, y + dy);
};

/** dry Wheatbelt scrub: straw-olive grass with sage blotches and pale tufts */
export const scrubHD = () => ctex("scrubHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#b9a865"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 18; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 120, 300); wrap(S, x, y, rad, (a, b) => blot(g, a, b, rad, r() < 0.5 ? "150,150,90" : "214,196,130", 0.35)); }
  g.lineWidth = 2; g.lineCap = "round";
  for (let i = 0; i < 1300; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 6, 15), lean = U(r, -3, 3), light = r() < 0.45;
    wrap(S, x, y, 20, (a, b) => { g.strokeStyle = light ? "rgba(236,222,160,0.45)" : "rgba(120,112,60,0.4)"; g.beginPath(); g.moveTo(a - 3 + lean, b - h); g.lineTo(a, b); g.lineTo(a + 3 + lean, b - h * 0.8); g.stroke(); });
  }
  for (let i = 0; i < 40; i++) { const x = U(r, 0, S), y = U(r, 0, S); wrap(S, x, y, 10, (a, b) => { g.fillStyle = "rgba(170,100,60,0.35)"; g.beginPath(); g.ellipse(a, b, 6, 3, 0, 0, 7); g.fill(); }); }
});

/** stubble strip along the fence: pale gold with short cut stalks in rows */
export const stubbleHD = () => ctex("stubbleHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#d4b874"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 12; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 100, 260); wrap(S, x, y, rad, (a, b) => blot(g, a, b, rad, r() < 0.5 ? "180,150,90" : "232,212,150", 0.4)); }
  g.lineWidth = 2.2;
  for (let row = 0; row < 32; row++) for (let i = 0; i < 40; i++) {
    const x = (i / 40) * S + U(r, -6, 6), y = (row / 32) * S + U(r, -3, 3);
    g.strokeStyle = r() < 0.5 ? "rgba(150,118,60,0.5)" : "rgba(245,228,170,0.55)";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -2, 2), y - U(r, 5, 9)); g.stroke();
  }
});

/** red-ochre dirt road: two darker wheel ruts along u, pale crown, pebbles */
export const roadHD = () => ctex("roadHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#c2774a"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 90, 240); wrap(S, x, y, rad, (a, b) => blot(g, a, b, rad, r() < 0.5 ? "176,98,60" : "214,146,96", 0.45)); }
  // ruts along x (the road runs along u): v = 0.28 and 0.72 of the width
  for (const v of [0.27, 0.73]) {
    const gr = g.createLinearGradient(0, v * S - 60, 0, v * S + 60);
    gr.addColorStop(0, "rgba(140,70,40,0)"); gr.addColorStop(0.5, "rgba(140,70,40,0.45)"); gr.addColorStop(1, "rgba(140,70,40,0)");
    g.fillStyle = gr; g.fillRect(0, v * S - 60, S, 120);
  }
  for (let i = 0; i < 260; i++) { const x = U(r, 0, S), y = U(r, 0, S); wrap(S, x, y, 8, (a, b) => { g.fillStyle = r() < 0.5 ? "rgba(235,190,150,0.6)" : "rgba(120,60,40,0.45)"; g.beginPath(); g.ellipse(a, b, U(r, 2, 5), U(r, 1.5, 3.5), U(r, 0, 3), 0, 7); g.fill(); }); }
});

/** tilled soil between the wheat rows */
export const soilHD = () => ctex("soilHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#b07a3e"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 10; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 160); wrap(S, x, y, rad, (a, b) => blot(g, a, b, rad, r() < 0.5 ? "120,80,50" : "176,128,86", 0.4)); }
  for (let i = 0; i < 300; i++) { const x = U(r, 0, S), y = U(r, 0, S); g.fillStyle = r() < 0.5 ? "rgba(80,50,30,0.35)" : "rgba(200,160,110,0.35)"; g.fillRect(x, y, 3, 2); }
});

/** wheat: golden heads painted on the row mounds (u around the row, v along it) */
export const wheatHD = () => ctex("wheatHD", 512, 1024, (g, r) => {
  const W = 512, H = 1024;
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, "#c99a3e"); gr.addColorStop(0.5, "#f0c95e"); gr.addColorStop(1, "#c99a3e");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = U(r, 0, W), y = U(r, 0, H), a = U(r, -0.5, 0.5), l = U(r, 14, 26), light = r() < 0.55;
    g.strokeStyle = light ? "rgba(255,236,160,0.55)" : "rgba(150,104,36,0.45)"; g.lineWidth = U(r, 5, 8);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke();
  }
});

/** corrugated iron (roof, tank): ridges along v */
export const tinHD = (key: string, base: string) => ctex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 16) { g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(x, 0, 5, 512); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x + 9, 0, 5, 512); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(150,80,50,0.12)"; g.fillRect(Math.random() * 512, Math.random() * 512, 40, 60); }
});

/** army tent canvas */
export const canvasHD = () => ctex("tentHD", 512, 512, (g, r) => {
  g.fillStyle = "#b8a878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) blot(g, U(r, 0, 512), U(r, 0, 512), U(r, 60, 160), r() < 0.5 ? "150,138,96" : "214,204,160", 0.4);
  g.strokeStyle = "rgba(110,96,60,0.4)"; g.lineWidth = 3; for (let y = 0; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});

/** one wheat ear on a stalk, inked: stalk from (x0,y0) to the ear tip at angle a (radians from vertical) */
const ear = (g: CanvasRenderingContext2D, r: () => number, x0: number, y0: number, len: number, a: number, k: number) => {
  const sx = Math.sin(a), cy = Math.cos(a), x1 = x0 + sx * len, y1 = y0 - cy * len;
  g.strokeStyle = "#7a5420"; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = "#d9a843"; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const el = U(r, 26, 34) * k, ex = x1 + sx * el * 0.5, ey = y1 - cy * el * 0.5;
  // awns
  g.strokeStyle = "#a8782c"; g.lineWidth = 1.6 * k;
  for (let i = 0; i < 5; i++) { const t = -0.3 + i * 0.15; g.beginPath(); g.moveTo(ex + sx * el * t, ey - cy * el * t); g.lineTo(ex + sx * el * t + Math.sin(a + 0.5 - i * 0.25) * 22 * k, ey - cy * el * t - Math.cos(a + 0.5 - i * 0.25) * 22 * k); g.stroke(); }
  g.save(); g.translate(ex, ey); g.rotate(a);
  g.fillStyle = U(r, 0, 1) < 0.5 ? "#f2c85a" : "#e6b448"; g.strokeStyle = "#6e4a1c"; g.lineWidth = 3.2 * k;
  g.beginPath(); g.ellipse(0, 0, 7.5 * k, el * 0.5, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "rgba(140,90,30,0.7)"; g.lineWidth = 1.4 * k;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-6 * k, i * el * 0.16); g.lineTo(6 * k, i * el * 0.16 - 3 * k); g.stroke(); }
  g.restore();
};
/** fringe along the row ridge (card in the row's plane): stalks + ears rising from the bottom edge */
export const earsRowHD = () => ctex("earsRowHD", 1024, 256, (g, r) => {
  g.clearRect(0, 0, 1024, 256); g.lineCap = "round";
  for (let i = 0; i < 70; i++) ear(g, r, U(r, 10, 1014), 256, U(r, 90, 170), U(r, -0.35, 0.35), 1);
});
/** fringe across the row (card perpendicular to it): ears growing from the dome's arc (dome = half ellipse, card 1.6 x 1.3H) */
export const earsArcHD = () => ctex("earsArcHD", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.lineCap = "round";
  // card spans x -0.8..0.8 -> 0..512, y 0..1.3H -> 512..0 ; dome top at y = H -> 512 - 512/1.3
  const top = 512 / 1.3;
  for (let i = 0; i < 26; i++) {
    const u = U(r, -0.95, 0.95), x = 256 + u * 256, h = top * Math.sqrt(Math.max(0, 1 - u * u)), y = 512 - h + 8;
    ear(g, r, x, y, U(r, 40, 85), u * 0.9 + U(r, -0.2, 0.2), 0.55);
  }
});
