// Timeline of "The Army That Lost to Birds": shots timed to the voice words (emu-short/voice/words.json, frames =
// word onset x 30), the scene layout (fence along z = 0, wheat to the north, road + scrub to the south) and the camera
// grammar from the reference study: hard cuts on big reframes, smootherstep glides of 18-40 f, every hold creeps in,
// 7-frame flip kicks on impacts, rolls of 4-5 deg on punch words, no hand-held float.
export const FPS = 30;
export const TOTAL = 1950;
export const D0 = 0; // ground height (build.ts houses sit on it)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- layout ----------------
export const WHEAT_Z: [number, number] = [-95, -1.6]; // crop rows north of the fence
export const WHEAT_H = 0.95;
export const ROAD_Z = 7.5; // centre of the red dirt road (6 m wide)
export const GAP_X = [-3, 0, 3]; // fence posts the emus knock flat (shot 4)
export const TRAMPLE: [number, number] = [13.05, 13.75]; // seconds: posts topple between "trampled" and "fences"
// the gun line on the stubble strip between the fence and the road, guns facing north into the wheat
export const GUN_A: V3 = [-2, 0, 2.2], GUNNER_A: V3 = [-2, 0, 3.15];
export const GUN_B: V3 = [3, 0, 2.3], GUNNER_B: V3 = [3, 0, 3.25];
export const FARMER_AT: V3 = [4, 0, -5.2]; // shot 2 (proud, in the wheat)
export const FARMER_FENCE: V3 = [4, 0, -1.1]; // shot 5-6 (begging at the fence)
// the squad line-up (shot 7) on the stubble strip, truck parked further along the road
export const LINEUP = { major: [6.0, 0, 4.4] as V3, g1: [7.6, 0, 4.2] as V3, g2: [8.9, 0, 4.35] as V3, gunA: [10.5, 0, 4.0] as V3, gunB: [11.9, 0, 4.15] as V3 };
export const TRUCK_PARK = 19; // x where the truck stops (shot 6-7)
export const CAMP: V3 = [30, 0, 13.5]; // tent + table south of the road (shots 14, 16)
export const LOOKOUT: V3 = [-11, 0, -20.5]; // shot 9
export const FINAL: V3 = [0, 0, 2.4]; // the emu in the army hat next to the abandoned gun (shot 17)

// truck along the road (+x): x(t) per shot
export const truckX = (id: number, t: number) => {
  if (id === 6 || id === 7) return TRUCK_PARK - 26 * (1 - smooth((t - 20.2) / 2.1)); // rolls in, stops at 22.3 s
  if (id === 11 || id === 12) return -30 + 5.2 * (t - 37.8); // "faster than the truck": a steady 5.2 m/s
  if (id === 15) return 6 + 9 * Math.max(0, t - 52.0); // drives off home
  return TRUCK_PARK;
};
export const truckMoving = (id: number, t: number) => (id === 6 ? t < 22.3 : id === 11 || id === 12 || id === 15);

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number };
const sh = (id: number, a: number, b: number, light: Light = "day", extra: Partial<ShotDef> = {}): ShotDef => ({ id, a, b, light, tau: (t) => t, ...extra });
export const SHOTS: ShotDef[] = [
  sh(1, 0, 139),        // hook: gunner, then the emu chewing wheat ("birds", "And lost")
  sh(2, 139, 288),      // farm aerial, proud farmer
  sh(3, 288, 383),      // the herd walks in, eats
  sh(4, 383, 499),      // fence trampled, rabbits through the gap
  sh(5, 499, 587),      // farmer begs
  sh(6, 587, 680),      // tick, the truck rolls in
  sh(7, 680, 791),      // major, two gunners, two Lewis guns
  sh(8, 791, 953),      // open fire, the emus scatter
  sh(9, 953, 1072),     // the lookout
  sh(10, 1072, 1140),   // can't hit a bird that won't stand still
  sh(11, 1140, 1229),   // the gun truck
  sh(12, 1229, 1312),   // the emus overtake it
  sh(13, 1312, 1430, "golden", { sunAz: 30, sunEl: 10 }), // fire truck + pigeons
  sh(14, 1430, 1568),   // the major writes; the emu that walks through the bullets
  sh(15, 1568, 1636, "golden"), // the army goes home at sunset
  sh(16, 1636, 1802),   // tally; the field full of emus, wheat vanishing
  sh(17, 1802, TOTAL),  // the emu in the slouch hat, crane out
];
/** crossfades (frames) at place / time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 13: 8, 14: 8, 15: 8, 16: 8 };
export const FLASH_AT = 139;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0 (subject grows ~rate per frame); `punch` raises it for n frames with 8 f soft edges */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// shot 1 (hook): the Lewis gun barrel at the lens through the fence wires, gunner behind it; then the emu chewing
const S1a = (f: number) => dolly([-1.25, 1.3, -3.4], [-2, 1.28, 2.6], pushK(f, 0, 0.0025), { fov: 40 });
const S1b = (f: number) => dolly([-1.6, 1.45, -2.0], [-2, 1.4, 2.6], pushK(f, 40, 0.002, 0.005, 30), { fov: 38, roll: -0.04 }); // "Australian army"
export const HOOK_EMU: V3 = [-30, 0, -40];
const S1c = (f: number) => dolly(add(HOOK_EMU, [0.25, 1.95, 2.3]), add(HOOK_EMU, [0, 1.6, 0]), pushK(f, 101, 0.0025, 0.006, 22), { fov: 36 }); // "birds"
const S1d = (f: number) => dolly(add(HOOK_EMU, [-0.45, 1.9, 2.2]), add(HOOK_EMU, [0, 1.62, 0]), pushK(f, 121, 0.002), { fov: 36, roll: 0.045 }); // "And lost"
// shot 2: farm aerial (zoom pushes), cut to the proud farmer on "Soldiers"
const S2a = (f: number) => zoom([38, 26, 30], [-14, 2, -60], 44, pushK(f, 137, 0.0018));
const S2b = (f: number) => dolly([4.5, 1.55, -1.3], add(FARMER_AT, [0, 1.55, 0]), pushK(f, 188, 0.0022), { fov: 40 });
const S2c = (f: number) => dolly([5.4, 1.2, -1.9], add(FARMER_AT, [0, 1.45, 0]), pushK(f, 236, 0.002), { fov: 42, roll: 0.04 }); // "First World War"
// shot 3: low in the wheat looking south as the herd comes over the road; then the emus eating
const S3a = (f: number) => zoom([1.5, 1.45, -6.5], [-2, 1.4, 25], 42, pushK(f, 286, 0.0018, 0.004, 30)); // "estimated twenty thousand"
const S3b = (f: number) => dolly([-3.2, 1.75, 5.6], [-4.5, 1.15, -1.2], pushK(f, 346, 0.0025), { fov: 40 }); // "wandered in and ate it"
// shot 4: the fence gap from the road side, then ground level in the gap as the rabbits come through
const S4a = (f: number) => dolly([7.5, 1.55, 7.6], [0, 1.0, 0.6], pushK(f, 381, 0.002), { fov: 42 });
const S4b = (f: number) => dolly([6.6, 1.3, 6.2], [0, 0.8, 0.2], pushK(f, 406, 0.002), { fov: 42, roll: -0.04 }); // "fences" kick
const S4c = (f: number) => dolly([0.6, 0.5, -2.4], [0.1, 0.32, 3.0], pushK(f, 436, 0.0022), { fov: 44 }); // "rabbits"
// shot 5: the farmer begging at the fence (the lens is the minister)
const S5a = (f: number) => dolly([4.35, 1.62, 3.0], add(FARMER_FENCE, [0, 1.62, 0]), pushK(f, 497, 0.002), { fov: 40 });
const S5b = (f: number) => dolly([4.2, 1.6, 2.2], add(FARMER_FENCE, [0, 1.65, 0]), pushK(f, 514, 0.0025, 0.006, 30), { fov: 38, roll: 0.045 }); // "begged"
// shot 6: tick over the farmer ("He agreed"), then the truck rolls in on "real soldiers"
const S6a = (f: number) => dolly([4.3, 1.6, 2.4], add(FARMER_FENCE, [0, 1.7, 0]), pushK(f, 585, 0.002), { fov: 40 });
const S6b = (f: number): Shot => { const x = Math.min(truckX(6, T(f)), TRUCK_PARK); return { pos: [x + 7.5, 1.3, 14.5], look: [x + 0.5, 1.2, 7.4], fov: 42 }; }; // follows the truck until it parks
// shot 7: line-up seen from the road: glide along the major -> gunners -> guns
const L7 = (x: number, y: number, dz: number) => (f: number): Shot => dolly([x + 0.3, y + 0.05, 9.0 + dz], [x, y, 3.9], pushK(f, 680, 0.0015), { fov: 38 });
const S7a = L7(6.0, 1.62, 0), S7b = L7(8.25, 1.6, 0.3), S7c = (f: number): Shot => dolly([11.6, 1.2, 7.4], [11.2, 1.1, 4.0], pushK(f, 754, 0.002), { fov: 40, roll: -0.04 });
// shot 8: side view of gunner A firing; then a high aerial over the scatter
const S8a = (f: number) => dolly([-10.5, 1.65, 2.3], [-2.0, 1.3, 2.15], pushK(f, 789, 0.0022), { fov: 40 });
const S8b = (f: number) => dolly([-1.0, 2.2, 7.6], [-2.6, 0.7, -10], pushK(f, 810, 0.0012, 0.004, 30), { fov: 44, roll: -0.045 }); // "opened fire"
export const SCATTER: V3 = [0, 0, -28];
const S8c = (f: number) => zoom([4, 17, 4], add(SCATTER, [0, 0, -5]), 46, pushK(f, 851, 0.0012)); // "scattered"
// shot 9: the lookout group in the wheat; push on the lookout
const S9a = (f: number) => dolly(add(LOOKOUT, [3.4, 1.55, 6.0]), add(LOOKOUT, [-0.6, 1.25, 0]), pushK(f, 951, 0.0018), { fov: 42 });
const S9b = (f: number) => dolly(add(LOOKOUT, [1.6, 1.9, 3.2]), add(LOOKOUT, [0.35, 2.05, 0]), pushK(f, 998, 0.0022, 0.005, 30), { fov: 38 }); // "lookout"
const S9c = (f: number) => dolly(add(LOOKOUT, [-2.3, 2.6, 4.4]), add(LOOKOUT, [-2.2, 0.8, -1.0]), pushK(f, 1038, 0.002), { fov: 40 }); // "rest kept eating"
// shot 10: over the gunner's shoulder at the zig-zagging emu
const S10a = (f: number) => zoom([-0.9, 3.2, 7.0], [-2.5, 0.3, -10], 44, pushK(f, 1070, 0.001));
// shots 11-12: tracking the gun truck from the wheat behind the fence (one continuous move, no cut at 1229)
const S11a = (f: number): Shot => { const x = truckX(11, T(f)); return { pos: [x + 3.5, 3.0, -7.2], look: [x + 1.2, 1.3, 6.5], fov: 44 }; };
const S11b = (f: number): Shot => { const x = truckX(11, T(f)); return { pos: [x + 2.6, 2.8, -5.6], look: [x + 1.0, 1.5, 6.8], fov: 40, roll: 0.04 }; }; // "truck"
const S12a = (f: number): Shot => { const x = truckX(12, T(f)); return { pos: [x + 3.0, 2.2, 21.0], look: [x + 3.0, 0.4, 5.0], fov: 52, roll: -0.03 }; }; // "Unluckily"
// shot 13 (golden): the analogy, a fire truck chasing pigeons on the road far down the line
export const FIRE: V3 = [120, 0, ROAD_Z];
const S13a = (f: number) => zoom(add(FIRE, [-4, 1.8, 11.5]), add(FIRE, [-2.0, 1.0, 0]), 44, pushK(f, 1310, 0.0015));
const S13b = (f: number) => dolly(add(FIRE, [12, 0.7, 3.6]), add(FIRE, [3, 0.9, 0]), pushK(f, 1364, 0.0022), { fov: 42, roll: 0.04 }); // "pigeons": from ahead, birds in front of the engine
// shot 14: the major writing at the camp table; then the emu walking through the bullets toward the lens
const S14a = (f: number) => dolly(add(CAMP, [1.6, 1.6, -3.6]), add(CAMP, [0, 1.5, 0]), pushK(f, 1426, 0.0022), { fov: 40 });
export const HERO: V3 = [40, 0, ROAD_Z];
const S14b = (f: number) => dolly(add(HERO, [-4.2, 0.7, 3.6]), add(HERO, [0.6, 1.3, 0]), pushK(f, 1467, 0.0018), { fov: 40 }); // "could face machine guns"
const S14c = (f: number) => dolly(add(HERO, [-4.6, 0.9, -0.3]), add(HERO, [-1.8, 1.45, 0]), pushK(f, 1549, 0.003, 0.007, 18), { fov: 38, roll: -0.045 }); // "tanks"
// shot 15 (golden): emus at the fence watch the truck go home
const S15a = (f: number) => zoom([-3.0, 2.4, 3.6], [24, 0.9, 6.2], 40, pushK(f, 1566, 0.0018));
// shot 16: tally card in the major's hands; then the field full of emus (crane down a little as the wheat goes)
const S16a = (f: number) => dolly(add(CAMP, [0.25, 1.5, -1.9]), add(CAMP, [0, 1.35, 0.4]), pushK(f, 1634, 0.0025, 0.005, 30), { fov: 40 });
const S16b = (f: number) => zoom([10, 20, 18], [-4, 0, -36], 46, pushK(f, 1696, 0.0014, 0.004, 30)); // "but thousands"
// shot 17: the emu in the army hat by the abandoned gun; crane out over the field
const S17a = (f: number) => dolly(add(FINAL, [0.45, 1.85, 3.6]), add(FINAL, [0, 1.5, 0]), pushK(f, 1800, 0.0025), { fov: 38 });
const S17b = (f: number) => dolly(add(FINAL, [-0.35, 1.95, 2.6]), add(FINAL, [0, 1.62, 0]), pushK(f, 1871, 0.0022, 0.006, 28), { fov: 36, roll: 0.045 }); // "remember"
const CRANE: V3[] = [[3, 9, 12], [6, 26, 26], [-4, 0, -30]];
const S17c = (f: number): Shot => {
  const a = S17b(1918), s = glide((f - 1918) / 32), r = 1 - s, [C, B, L] = CRANE;
  return { pos: [0, 1, 2].map((i) => r * r * a.pos[i] + 2 * s * r * C[i] + s * s * B[i]) as V3,
    look: [0, 1, 2].map((i) => a.look[i] + (L[i] - a.look[i]) * s) as V3, fov: (a.fov ?? 36) + (46 - (a.fov ?? 36)) * s, roll: (a.roll ?? 0) * r };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 40, dur: 30, s: S1b }, { f: 101, cut: true, s: S1c }, { f: 121, dur: 18, s: S1d }],
  2: [{ f: 137, s: S2a }, { f: 188, cut: true, s: S2b }, { f: 236, dur: 26, s: S2c }],
  3: [{ f: 286, s: S3a }, { f: 346, cut: true, s: S3b }],
  4: [{ f: 381, s: S4a }, { f: 406, dur: 18, s: S4b }, { f: 436, cut: true, s: S4c }],
  5: [{ f: 497, s: S5a }, { f: 514, dur: 24, s: S5b }],
  6: [{ f: 585, s: S6a }, { f: 620, cut: true, s: S6b }],
  7: [{ f: 680, s: S7a }, { f: 718, dur: 26, s: S7b }, { f: 754, cut: true, s: S7c }],
  8: [{ f: 789, s: S8a }, { f: 810, dur: 18, s: S8b }, { f: 851, cut: true, s: S8c }],
  9: [{ f: 951, s: S9a }, { f: 990, dur: 26, s: S9b }, { f: 1038, cut: true, s: S9c }],
  10: [{ f: 1070, s: S10a }],
  11: [{ f: 1138, s: S11a }, { f: 1172, dur: 26, s: S11b }],
  12: [{ f: 1138, s: S11a }, { f: 1172, dur: 26, s: S11b }, { f: 1222, dur: 26, s: S12a }],
  13: [{ f: 1308, s: S13a }, { f: 1364, cut: true, s: S13b }],
  14: [{ f: 1426, s: S14a }, { f: 1467, cut: true, s: S14b }, { f: 1549, cut: true, s: S14c }],
  15: [{ f: 1564, s: S15a }],
  16: [{ f: 1632, s: S16a }, { f: 1696, cut: true, s: S16b }],
  17: [{ f: 1800, s: S17a }, { f: 1866, dur: 20, s: S17b }, { f: 1918, cut: true, s: S17c }],
};

// impact kicks: image offset flips sign every frame, decays over 7 f (t in seconds, gain)
const KICKS: [number, number][] = [
  [13.6, 1.0], // "fences": the posts hit the ground
  ...Array.from({ length: 10 }, (_, i) => [27.43 + i * 0.1, 0.32] as [number, number]), // "opened fire": the Lewis gun
  [51.7, 0.9], // "tanks"
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12 },              // gun at the lens, focus on the gunner (look point)
  { f: 101, cInf: 15 },            // emu CU
  { f: 139, cInf: 0 },             // farm aerial
  { f: 188, cInf: 12 },            // farmer MS
  { f: 288, cInf: 0 },             // herd wide
  { f: 346, cInf: 10 },            // emus eating
  { f: 383, cInf: 0 },             // fence
  { f: 436, cInf: 8, focus: () => [0.4, 0.3, 0.6] }, // rabbits at ground level
  { f: 499, cInf: 12 },            // begging MS
  { f: 620, cInf: 0 },             // truck arrives
  { f: 680, cInf: 10 },            // line-up MS
  { f: 791, cInf: 12 },            // gunner firing
  { f: 851, cInf: 0 },             // scatter aerial
  { f: 953, cInf: 8 },             // lookout group
  { f: 990, dur: 26, cInf: 13 },   // lookout CU
  { f: 1072, cInf: 6 },            // over the shoulder
  { f: 1140, cInf: 0 },            // truck tracking
  { f: 1312, cInf: 5 },            // golden analogy
  { f: 1430, cInf: 12 },           // major writing
  { f: 1467, cInf: 9 },            // emu hero
  { f: 1568, cInf: 5 },            // sunset departure
  { f: 1636, cInf: 14 },           // tally CU
  { f: 1696, cInf: 0 },            // field of emus
  { f: 1802, cInf: 14 },           // final emu CU
  { f: 1918, dur: 32, cInf: 0 },   // crane out
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects (Kenney / cartoon plants via build.ts kitClone): visible while a <= f < b */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 1430, b: 1467, kit: "plant_bushDetailed", pos: [32.4, 0, 10.6], s: 1.0, yaw: 1.1 }, // camp: bush bottom-right
];

// ---------------- guns (shared by world.ts models and cast.ts muzzle flashes) ----------------
/** yaw 0 = barrel toward -z (north, into the wheat); pitch up positive */
export type GunPose = { pos: V3; yaw: number; pitch: number; recoil: number };
export const FIRE_T: [number, number] = [27.43, 28.6]; // "opened fire": one burst
/** the zig-zag target in shot 10 and where the gun points (it lags the bird by ~0.35 s) */
export const zigX = (t: number) => -2.4 + 3.0 * Math.sin((t - 35.7) * 3.1);
export const ZIG_Z = -10;
const aimYaw = (from: V3, x: number, z: number) => Math.atan2(-(x - from[0]), -(z - from[2]));
export const gunsAt = (id: number, t: number): (GunPose | null)[] => {
  const burst = t >= FIRE_T[0] && t < FIRE_T[1];
  const rec = burst ? 0.035 * (Math.floor(t * 30) % 2) : 0;
  const ground = (p: V3, yaw = 0, pitch = 0.02, recoil = 0): GunPose => ({ pos: p, yaw, pitch, recoil });
  switch (id) {
    case 1: return [ground(GUN_A, 0.75), ground(GUN_B, -0.5)];
    case 7: return [ground(LINEUP.gunA, -0.25), ground(LINEUP.gunB, 0.2)];
    case 8: return [ground(GUN_A, 0.1, 0.03, rec), ground(GUN_B, -0.15, 0.03, rec * 0.7)];
    case 9: return [ground(GUN_A, 0.3), ground(GUN_B, -0.2)];
    case 10: return [ground(GUN_A, aimYaw(GUN_A, zigX(t - 0.35), ZIG_Z), 0.03, Math.floor(t * 30) % 3 === 0 ? 0.03 : 0), ground(GUN_B, -0.2)];
    case 17: return [{ pos: [FINAL[0] + 0.95, 0, FINAL[2] + 0.15], yaw: 0.7, pitch: -0.25, recoil: 0 }, null]; // abandoned, nose down
    case 14: case 16: return [ground(GUN_A, 0), ground(GUN_B, 0)];
    default: return [null, null]; // before the army arrives / while it is on the road / gone home
  }
};
/** muzzle position of a ground gun (barrel tip 1.05 m in front of the pivot at 1.15 m) */
export const muzzleOf = (g: GunPose): V3 => {
  const L = 1.05;
  return [g.pos[0] - Math.sin(g.yaw) * Math.cos(g.pitch) * L, g.pos[1] + 1.15 + Math.sin(g.pitch) * L, g.pos[2] - Math.cos(g.yaw) * Math.cos(g.pitch) * L + g.recoil];
};
