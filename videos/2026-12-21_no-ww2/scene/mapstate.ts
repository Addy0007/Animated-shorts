// What every country tile does at time t (colour, lift, scale, slide), plus the "alternate world" colours for the atlas.
import { pastelOf, COUNTRIES } from "../../../src/library/environments/worldmap/map";
import { MS, WATCH, ONE, SPLIT, OLD, EAST, EMPIRE, RED, AFRICA } from "./story";

export const GERCOL = "#f2c25a", KORCOL = "#8fd47e", POLCOL = "#f59aa8", RED_E = "#e8605a", WEST = "#8fb8ee", EASTC = "#ee8f8f";
export const EMPIRE_ASIA = ["IND", "PAK", "BGD", "MMR", "LKA", "MYS"];
export const EMPIRE_AFRICA = ["NGA", "GHA", "SLE", "GMB", "KEN", "UGA", "TZA", "ZMB", "ZWE", "MWI", "BWA", "LSO", "SWZ", "NAM", "ZAF", "SDN", "SSD", "SOL"];
export const EMPIRE_REST = ["CAN", "AUS", "NZL", "GUY", "BLZ", "JAM", "CYP"];
const HIDDEN = new Set(["DEU_W", "DEU_E", "POL38", "GERX", "GERU", "KORU"]);
const ripple0: [number, number] = [15, 50];

const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bump = (x: number) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
/** centre (lon, mercY) of a region's biggest ring */
const centreOf = (() => {
  const c: Record<string, [number, number]> = {};
  return (k: string) => {
    if (c[k]) return c[k];
    let big = COUNTRIES[k][0];
    for (const r of COUNTRIES[k]) if (r.length > big.length) big = r;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < big.length; i += 2) { x0 = Math.min(x0, big[i]); x1 = Math.max(x1, big[i]); y0 = Math.min(y0, big[i + 1]); y1 = Math.max(y1, big[i + 1]); }
    return (c[k] = [(x0 + x1) / 2, (y0 + y1) / 2]);
  };
})();
export { centreOf };

/** time a tile turns empire-red (Infinity = never) */
export const redAt = (k: string) => {
  if (k === "GBR") return EMPIRE;
  if (EMPIRE_ASIA.includes(k)) return RED + 0.05 * Math.abs(centreOf(k)[0] - 78) / 5;
  if (EMPIRE_AFRICA.includes(k)) return AFRICA - 0.3 + 0.04 * Math.hypot(centreOf(k)[0] - 20, centreOf(k)[1] - 0);
  if (EMPIRE_REST.includes(k)) return AFRICA + 0.4;
  return Infinity;
};

export type TileState = { color: string; lift: number; scale: number; dx: number; dz: number };
/** per-tile state; null = keep hidden */
export const tileAt = (k: string, id: number, t: number): TileState | null => {
  const s: TileState = { color: pastelOf(k), lift: 0, scale: 1, dx: 0, dz: 0 };
  const merged = t >= ONE + 0.6, polDone = t >= EAST + 0.9;
  // shot 3: the whole map ripples up from central Europe
  if (id === 3) { const [cx, cy] = centreOf(k), d = Math.hypot(cx - ripple0[0], cy - ripple0[1]); s.lift = 1.4 * bump((t - WATCH - 0.25 - d * 0.012) / 0.55); }
  // Germany: split halves in shot 4 until merged; afterwards one tile (GERU once Poland has moved)
  if (k === "DEU_W" || k === "DEU_E") {
    if (id !== 4 || merged) return null;
    const u = ease((t - ONE) / 0.45), w = k === "DEU_W";
    s.color = mixHex(w ? WEST : EASTC, GERCOL, u); s.dx = (w ? -0.5 : 0.5) * (1 - u) * MS * 0.5; s.lift = 0.6 * bump((t - ONE) / 0.45);
    return s;
  }
  if (k === "DEU") { if ((id === 4 && !merged) || polDone) return null; if (t >= ONE) s.color = GERCOL; return s; }
  if (k === "GERX") {
    if (t < EAST + 0.1 || polDone) return null;
    const u = (t - EAST - 0.1) / 0.5; s.color = GERCOL; s.scale = Math.min(1, ease(u * 1.4)); s.lift = 0.04 + 0.8 * bump(u); return s;
  }
  if (k === "GERU") { if (!polDone) return null; s.color = GERCOL; s.lift = 0.02; return s; }
  // Korea: two halves with a gap in shot 5, merging on "never split"; one tile after
  if (k === "KOR" || k === "PRK") {
    if (t >= SPLIT + 0.7) return null;
    if (id === 5) {
      const u = ease((t - SPLIT) / 0.5), n = k === "PRK";
      s.color = mixHex(n ? EASTC : WEST, KORCOL, u); s.dz = (n ? -0.6 : 0.6) * (1 - u) * MS * 0.5; s.lift = 0.6 * bump((t - SPLIT) / 0.5);
    }
    return s;
  }
  if (k === "KORU") { if (t < SPLIT + 0.7) return null; s.color = KORCOL; return s; }
  // Poland: lifts, slides east and becomes its 1938 shape
  if (k === "POL" || k === "POL38") {
    const a = centreOf("POL"), b = centreOf("POL38");
    const u = ease((t - OLD) / (EAST - OLD)), up = 2.2 * Math.sin(Math.PI * cl((t - OLD) / (EAST - OLD + 0.05)));
    const swap = cl((t - (OLD + EAST) / 2 + 0.25) / 0.5);
    if (k === "POL") {
      if (t >= EAST) return null;
      s.color = id >= 6 ? POLCOL : s.color; s.lift = up; s.dx = (b[0] - a[0]) * MS * u; s.dz = -(b[1] - a[1]) * MS * u; s.scale = 1 - swap; return s;
    }
    if (t < OLD + 0.3) return null;
    s.color = POLCOL; s.lift = 0.06 + up; s.dx = -(b[0] - a[0]) * MS * (1 - u); s.dz = (b[1] - a[1]) * MS * (1 - u); s.scale = swap;
    return s;
  }
  // the empire turns red with a little flip
  const r = redAt(k);
  if (t >= r - 0.15) { const u = (t - r + 0.15) / 0.45; s.lift = Math.max(s.lift, 1.2 * bump(u)); if (u > 0.4) s.color = RED_E; }
  if (HIDDEN.has(k)) return null;
  return s;
};

/** the alternate world (atlas, classroom wall map) */
export const altColor = (k: string): string | null => {
  if (["DEU", "DEU_W", "DEU_E", "GERX", "POL", "KOR", "PRK"].includes(k)) return null;
  if (k === "GERU") return GERCOL;
  if (k === "KORU") return KORCOL;
  if (k === "POL38") return POLCOL;
  if (k === "GBR" || EMPIRE_ASIA.includes(k) || EMPIRE_AFRICA.includes(k) || EMPIRE_REST.includes(k)) return RED_E;
  return pastelOf(k);
};
export const ALT_LATE = ["GERU", "POL38"];

export function mixHex(a: string, b: string, t: number) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}
