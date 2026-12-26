// The sets: a cosy 1955 living room (tree, fire, snowy window), the breakfast table with the newspaper, the air-defence
// control room (glowing plotting board, green scopes, string lights, alarm), the snowy village (street + from the air), a modern room.
import * as THREE from "three";
import { Batch, Kit, V, lam } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK, LightPreset } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { bx } from "../../../src/library/environments/rooms";
import { snowHouse, snowPine, houseParts } from "../../../src/library/environments/props/winter";
import { hdr, tbox, wallpaper, wood, rug, glow, pool, Lights, fancyTree, present, fireplace, nightWindow } from "../../../src/library/environments/cosy";
import { paintMap } from "../../../src/library/environments/worldmap/map";
import { seeded } from "../../../src/library/environments/scenery";
import { stage, CamX, DESKS } from "./cast";
import { FPS, V3, camAt, HOME, TABLE, BASE, SKY, HERO, MOD, REACH, PICK, HO, SLEIGH } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const col = (c: string) => lam("c" + c, () => ({ color: c }));

const NIGHT: LightPreset = { ...LIGHTS.day, lit: [0.85, 0.98, 1.5], shade: [0.26, 0.26, 0.6], lift: [0.05, 0.05, 0.16], charTint: [0.98, 0.96, 1.06],
  sunCol: "#c8d8ff", sunI: 2.0, sky: "#8aa0d8", ground: "#3a4068", hemiI: 0.6 };
const COSY: LightPreset = { ...LIGHTS.day, lit: [1.45, 1.12, 0.82], shade: [0.42, 0.26, 0.36], lift: [0.08, 0.04, 0.08], charTint: [1.06, 0.98, 0.9] };
/** control room at night: blue walls, teal light from the board */
const BASEL: LightPreset = { ...LIGHTS.day, lit: [1.05, 1.15, 1.4], shade: [0.26, 0.28, 0.5], lift: [0.04, 0.06, 0.13], charTint: [1.02, 1.0, 1.02] };
const ALARM: LightPreset = { ...BASEL, lit: [1.9, 0.62, 0.6], shade: [0.5, 0.14, 0.24], lift: [0.14, 0.02, 0.05], charTint: [1.14, 0.78, 0.76] };

/** walls, floor and skirting with painted materials */
const shell = (b: Batch, o: V3, w: number, back: number, h: number, wall: THREE.Material, floor: THREE.Material, trim: string) => {
  tbox(b, o, -w / 2, -0.1, -back, w, 0.1, back + 7, floor, 1.6); tbox(b, o, -w / 2, 0, -back - 0.2, w, h, 0.2, wall, 1.5);
  for (const s of [-1, 1]) tbox(b, o, s > 0 ? w / 2 : -w / 2 - 0.2, 0, -back - 0.2, 0.2, h, back + 7, wall, 1.5);
  tbox(b, o, -w / 2, 0, -back, w, 0.22, 0.06, col(trim));
};
/** steel wall panels with rivets */
const panels = lam("basePanels", () => ({ map: ctex("basePanels", 512, 512, (g) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * 256, y = j * 256; g.fillStyle = (i + j) % 2 ? "#34568a" : "#2f4f80"; g.fillRect(x, y, 256, 256); g.strokeStyle = "#182c52"; g.lineWidth = 8; g.strokeRect(x, y, 256, 256);
    g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x + 8, y + 8, 240, 8); g.fillStyle = "#6f92c4"; for (const [a, c] of [[24, 28], [232, 28], [24, 232], [232, 232]]) { g.beginPath(); g.arc(x + a, y + c, 6, 0, 7); g.fill(); }
  } }) }));
const tiles = lam("baseTiles", () => ({ map: ctex("baseTiles", 256, 256, (g) => { g.fillStyle = "#3f5f92"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#365383"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); }) }));
const spr = (p: THREE.Object3D, s: THREE.Object3D, o: V3, x: number, y: number, z: number) => { s.position.set(o[0] + x, o[1] + y, o[2] + z); p.add(s); return s; };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2a3460", 120, 500);
  private stars: THREE.Points; private moon: THREE.Mesh;
  private home = new THREE.Group(); private base = new THREE.Group(); private skySet = new THREE.Group(); private mod = new THREE.Group();
  private table = new THREE.Group(); private deskG = new THREE.Group(); private frontG = new THREE.Group(); private scopeG = new THREE.Group();
  private L: Lights[] = []; private fires: ((t: number) => void)[] = []; private alarmMat = hdr("#ff2a2a", 1); private alarms: THREE.Sprite[] = [];
  private redGlow = glow("#ff3a3a", 1.5, 0.8); private moonGlow = glow("#ffe6b0", 1300, 0.55); private blip = new THREE.Group(); private sweep: THREE.Mesh; private snow: THREE.Points;

  /** `use` swaps the cast / cameras (videos/_lab re-stages this set) */
  constructor(_kit: Kit, private use: { stage?: typeof stage; camAt?: typeof camAt } = {}) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(-0.05, 0.5, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    const r0 = seeded(7), sp = new Float32Array(1400 * 3);
    for (let i = 0; i < 1400; i++) { const a = r0() * 6.283, e = Math.asin(r0() * 1.1 - 0.1), d = 3000; sp[i * 3] = Math.cos(a) * Math.cos(e) * d; sp[i * 3 + 1] = Math.sin(e) * d; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ fog: false, map: ctex("moonFace", 512, 512, (g, r) => {
      g.fillStyle = "#fff2c4"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "rgba(232,200,130,.5)" : "rgba(240,214,150,.6)"; g.beginPath(); g.arc(60 + r() * 390, 60 + r() * 390, 14 + r() * 46, 0, 7); g.fill(); } }) }));
    (this.moon.material as THREE.MeshBasicMaterial).color.setScalar(1.12);
    this.moon.layers.set(NOINK); R.add(this.moon, this.moonGlow);
    const sn = new Float32Array(900 * 3); for (let i = 0; i < sn.length; i++) sn[i] = r0();
    const ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array(900 * 3), 3)); ng.userData.seed = sn;
    this.snow = new THREE.Points(ng, new THREE.PointsMaterial({ map: ctex("flake", 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "#fff"); q.addColorStop(0.5, "rgba(255,255,255,.9)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), size: 0.16, transparent: true, depthWrite: false, fog: false }));
    this.snow.frustumCulled = false; this.snow.layers.set(NOINK); R.add(this.snow);

    const lightsOf = (g: THREE.Group, l: Lights) => { l.build(g); this.L.push(l); };
    // ---- 1955 living room: teal wallpaper, big tree, fireplace, phone table ----
    const hb = new Batch(), hl = new Lights();
    shell(hb, HOME, 7, 3, 3.6, wallpaper(), wood("#a5642f"), "#fdf0d4");
    this.home.add(fancyTree(HOME, -1.05, -2.0, 2.35, hl)); this.fires.push(fireplace(this.home, hb, HOME, 1.05, -3, hl));
    nightWindow(this.home, hb, HOME, -0.75, 2.0, -3, 1.3, 1.3);
    hl.string([-3.4, 3.15, -2.85], [0.2, 3.1, -2.85], 0.35, 16).string([0.2, 3.1, -2.85], [3.4, 3.15, -2.85], 0.35, 16);
    this.home.add(rug(HOME, 0, -0.7, 3.4, 2.6));
    for (const [x, z, w0, h0, c, c2] of [[-0.95, -1.05, 0.42, 0.36, "#d8323a", "#ffd76a"], [-0.6, -1.45, 0.34, 0.5, "#3f7fd5", "#ffffff"], [-1.4, -1.2, 0.36, 0.28, "#3f9a5a", "#ffd76a"], [-0.72, -0.72, 0.26, 0.22, "#f0b832", "#d8323a"], [1.35, -1.75, 0.36, 0.3, "#9a5ad8", "#ffffff"]] as [number, number, number, number, string, string][]) present(hb, HOME, x, z, w0, h0, c, c2);
    tbox(hb, HOME, 0.42, 0.68, -1.3, 0.75, 0.06, 0.55, wood("#8a4e28")); for (const [x, z] of [[0.45, -1.27], [1.1, -1.27], [0.45, -0.82], [1.1, -0.82]]) tbox(hb, HOME, x, 0, z, 0.05, 0.68, 0.05, wood("#8a4e28"));
    hb.build(this.home); lightsOf(this.home, hl); R.add(this.home);

    // ---- breakfast table with the newspaper ----
    const tb = new Batch(), tl = new Lights(0.016, 0.2);
    tbox(tb, TABLE, -2, -0.1, -2, 4, 0.1, 4, wood("#b06a34"), 1.3);
    const T = TABLE, put = (g: THREE.BufferGeometry, x: number, y: number, z: number, c: string) => tb.add(g.translate(T[0] + x, T[1] + y, T[2] + z), col(c));
    put(new THREE.CylinderGeometry(0.11, 0.095, 0.17, 24), 0.56, 0.085, -0.4, "#d8323a"); put(new THREE.CylinderGeometry(0.092, 0.092, 0.01, 24), 0.56, 0.172, -0.4, "#5a2f1c"); put(new THREE.TorusGeometry(0.06, 0.018, 8, 18), 0.69, 0.09, -0.4, "#d8323a");
    for (const [x, z] of [[0.53, -0.42], [0.59, -0.38], [0.58, -0.45]]) put(new THREE.BoxGeometry(0.035, 0.02, 0.035), x, 0.185, z, "#fff8f0");
    put(new THREE.CylinderGeometry(0.2, 0.15, 0.025, 30), -0.58, 0.013, 0.42, "#f4f6fa");
    for (const [x, z] of [[-0.64, 0.38], [-0.52, 0.42], [-0.6, 0.5]]) { put(new THREE.CylinderGeometry(0.068, 0.068, 0.022, 18), x, 0.04, z, "#d8954a"); for (let i = 0; i < 5; i++) put(new THREE.SphereGeometry(0.011, 6, 5), x + Math.cos(i * 1.3) * 0.036, 0.053, z + Math.sin(i * 1.3) * 0.036, "#4a2818"); }
    for (let i = 0; i < 90; i++) { const a = r0() * 6.28, side = i % 3, u = r0(); const x = side === 0 ? -0.75 + u * 1.5 : side === 1 ? -0.62 + r0() * 0.1 : 0.55 + r0() * 0.1, z = side === 0 ? -0.72 + r0() * 0.08 : side === 1 ? -0.75 + u * 0.8 : 0.0 + u * 0.8; tb.add(new THREE.ConeGeometry(0.022, 0.16, 5).rotateZ(Math.PI / 2).rotateY(a).translate(T[0] + x, 0.03, T[2] + z), col(i % 2 ? "#2f8a4a" : "#1f6a3a")); if (i % 6 === 0) put(new THREE.SphereGeometry(0.022, 10, 8), x, 0.06, z, "#e02a38"); if (i % 5 === 0) tl.at(T[0] + x, 0.07, T[2] + z); }
    tb.build(this.table); lightsOf(this.table, tl); spr(this.table, pool("#ffb45a", 3, 3, 0.18), T, 0, 0.001, 0); R.add(this.table);

    // ---- control room: steel panels, glowing plotting board, consoles, string lights ----
    const cb = new Batch(), cl = new Lights(0.03, 0.32);
    shell(cb, BASE, 9, 3.4, 6, panels, tiles, "#1c3058");
    tbox(cb, BASE, -2.65, 1.05, -3.4, 5.3, 2.5, 0.06, col("#141e38"));
    const board = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.3), new THREE.MeshBasicMaterial({ map: ctex("plotBoard2", 2048, 924, (g) => {
      paintMap(g, 2048, 924, [-150, -40, 14, 68], (k) => (k === "USA" ? "#2fd0c0" : k === "CAN" ? "#239fb0" : k === "MEX" ? "#1f8a9a" : "#1a6a86"), "#0a2a4e");
      g.strokeStyle = "rgba(150,240,255,0.28)"; g.lineWidth = 3; for (let x = 0; x < 2048; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 924); g.stroke(); } for (let y = 0; y < 924; y += 116) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
      for (const q of [130, 260, 390]) { g.strokeStyle = "rgba(200,255,250,.45)"; g.lineWidth = 5; g.beginPath(); g.arc(1024, 500, q, 0, 7); g.stroke(); }
    }) }));
    (board.material as THREE.MeshBasicMaterial).color.setScalar(1.05);
    board.layers.set(NOINK); spr(this.base, board, BASE, 0, 2.3, -3.32);
    const sw = new THREE.CircleGeometry(1.1, 24, 0, 0.7); this.sweep = new THREE.Mesh(sw, new THREE.MeshBasicMaterial({ color: "#7affea", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.sweep.layers.set(NOINK); spr(this.base, this.sweep, BASE, 0, 2.2, -3.3);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), hdr("#ff4a3a", 2.5)); dot.layers.set(NOINK); this.blip.add(dot, glow("#ff5a4a", 0.7, 0.9)); this.base.add(this.blip);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {                       // consoles: green scopes + blinking keys
      const x = s * (1.35 + i * 1.15); tbox(cb, BASE, x - 0.52, 0, -2.95, 1.04, 0.95, 0.7, col("#5a78a8")); tbox(cb, BASE, x - 0.52, 0.95, -3.05, 1.04, 0.62, 0.5, col("#6c8cbc"));
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), hdr("#3aff8a", 1.15)); m.layers.set(NOINK); spr(this.base, m, BASE, x - 0.2, 1.27, -2.54); spr(this.base, glow("#3aff8a", 1.1, 0.35), BASE, x - 0.2, 1.27, -2.45);
      for (let k = 0; k < 6; k++) cl.at(BASE[0] + x + 0.13 + (k % 3) * 0.13, 1.18 + Math.floor(k / 3) * 0.17, BASE[2] - 2.53);
    }
    for (const [x0, x1] of [[-4.4, -1.4], [-1.4, 1.4], [1.4, 4.4]]) cl.string([BASE[0] + x0, 3.75, BASE[2] - 3.1], [BASE[0] + x1, 3.75, BASE[2] - 3.1], 0.32, 13);
    for (const x of [-1.5, 1.5]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), this.alarmMat); m.layers.set(NOINK); spr(this.base, m, BASE, x, 3.42, -2.9); const g = glow("#ff2a2a", 5, 1); spr(this.base, g, BASE, x, 3.4, -2.7); this.alarms.push(g); }
    spr(this.base, glow("#5ae0ff", 6, 0.22), BASE, 0, 2.3, -2.9); spr(this.base, pool("#4ac8ff", 5, 4, 0.22), BASE, 0, 0.01, -1.6);
    for (const [x, z] of DESKS.slice(2)) { tbox(cb, BASE, x - 0.55, 0.74, z - 0.35, 1.1, 0.06, 0.6, wood("#a8703c")); tbox(cb, BASE, x - 0.48, 0, z - 0.28, 0.96, 0.74, 0.45, wood("#8a5630")); }
    cb.build(this.base); lightsOf(this.base, cl);
    // the colonel's desk: lamp, tiny tree, papers
    const db = new Batch(), dl = new Lights(0.012, 0.12), D: V3 = [BASE[0], 0.84, BASE[2]];
    tbox(db, BASE, -1.05, 0, -0.1, 2.1, 0.78, 0.75, wood("#8a5630")); tbox(db, BASE, -1.12, 0.78, -0.17, 2.24, 0.06, 0.9, wood("#b87a42"));
    this.deskG.add(fancyTree(D, -0.62, 0.2, 0.55, dl));
    db.add(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 16).translate(D[0] + 0.92, 0.855, 0.1), col("#c89a3a")); db.add(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8).translate(D[0] + 0.92, 1.04, 0.1), col("#c89a3a")); db.add(new THREE.CylinderGeometry(0.07, 0.17, 0.14, 20).translate(D[0] + 0.92, 1.26, 0.1), col("#2f9a6a"));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), hdr("#ffd88a", 3)); bulb.layers.set(NOINK); spr(this.deskG, bulb, BASE, 0.92, 1.18, 0.1); spr(this.deskG, glow("#ffc05a", 1.5, 0.5), BASE, 0.92, 1.15, 0.15); spr(this.deskG, pool("#ffc05a", 1.3, 0.8, 0.4), BASE, 0.7, 0.845, 0.25);
    tbox(db, BASE, -0.3, 0.84, 0.25, 0.3, 0.012, 0.36, col("#f6f0e0")); tbox(db, BASE, -0.22, 0.852, 0.28, 0.3, 0.012, 0.36, col("#fffaf0"));
    db.build(this.deskG); lightsOf(this.deskG, dl); this.base.add(this.deskG); this.deskG.add(this.redGlow);
    const fb = new Batch(); for (const [x, z] of DESKS.slice(0, 2)) { tbox(fb, BASE, x - 0.55, 0.74, z - 0.35, 1.1, 0.06, 0.6, wood("#a8703c")); tbox(fb, BASE, x - 0.48, 0, z - 0.28, 0.96, 0.74, 0.45, wood("#8a5630")); } fb.build(this.frontG); this.base.add(this.frontG);
    // the big radar scope console (radar shot only)
    const sb = new Batch(); tbox(sb, BASE, -0.75, 0, -0.1, 1.5, 1.24, 0.6, col("#5a78a8")); tbox(sb, BASE, -0.8, 1.24, -0.12, 1.6, 0.05, 0.64, col("#8aa8d4")); sb.build(this.scopeG);
    const sl = new Lights(0.022, 0.2); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sl.at(BASE[0] + s * 0.65, 0.3 + i * 0.16, 0.52); lightsOf(this.scopeG, sl); spr(this.scopeG, glow("#3aff8a", 2.6, 0.4), BASE, 0, 0.75, 0.6); this.base.add(this.scopeG);
    R.add(this.base);

    // ---- snowy village: the kid's street (HERO) and roofs far below the sleigh ----
    const vb = new Batch(), vl = new Lights(0.09, 1.1), rv = seeded(31), GY = HERO[1], win = hdr("#ffb83a", 1.7), trim = col("#fff4e0");
    vb.add(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(SKY[0], GY, SKY[2]), col("#dfe9ff"));
    const house = (x: number, z: number, i: number, yaw: number, s = 1) => {
      snowHouse(vb, x, GY, z, i, yaw, s); const m = new THREE.Matrix4().compose(V(x, GY, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), V(s, s, s));
      for (const g of houseParts().window) vb.add(g, win, m);
      for (const sx of [-1.4, 1.4]) for (const [bx0, by0, bw, bh] of [[0, 0.53, 1.15, 0.13], [0, -0.53, 1.25, 0.16], [-0.52, 0, 0.12, 1], [0.52, 0, 0.12, 1], [0, 0, 0.07, 0.95], [0, 0, 0.95, 0.07]]) vb.add(new THREE.BoxGeometry(bw, bh, 0.14).translate(sx + bx0, 1.76 + by0, 2.3), trim, m);
      for (const sx of [-0.47, 0.47]) vb.add(new THREE.BoxGeometry(0.13, 1.7, 0.14).translate(sx, 0.85, 2.3), trim, m); vb.add(new THREE.BoxGeometry(1.1, 0.14, 0.14).translate(0, 1.72, 2.3), trim, m);
      vb.add(new THREE.TorusGeometry(0.2, 0.07, 8, 16).translate(0, 1.15, 2.36), col("#2f8a4a"), m); vb.add(new THREE.BoxGeometry(1.2, 0.12, 0.7).translate(0, 0.06, 2.6), col("#f4f8ff"), m);
      for (const sx of [-1.4, 1.4]) { const h = glow("#ffb040", 3.6 * s, 0.55); h.position.set(x + (Math.cos(yaw) * sx + Math.sin(yaw) * 2.5) * s, GY + 1.76 * s, z + (Math.cos(yaw) * 2.5 - Math.sin(yaw) * sx) * s); this.skySet.add(h); }
      const g = pool("#ffb040", 9 * s, 7 * s, 0.4); g.position.set(x + Math.sin(yaw) * 5 * s, GY + 0.06, z + Math.cos(yaw) * 5 * s); this.skySet.add(g);
    };
    for (const [dx, dz, i, yaw, s] of [[0, 0, 1, 0, 1.15], [-8.5, -5, 2, 0.3, 1], [8.5, -6, 0, -0.3, 1], [-4, -17, 4, 0.1, 1], [5.5, -19, 5, -0.1, 1.1], [-14, -20, 3, 0.2, 1], [15, -22, 1, -0.2, 1]] as number[][]) house(HERO[0] + dx, HERO[2] + dz, i, yaw, s);
    for (let i = 0; i <= 14; i++) vl.at(HERO[0] - 3.1 + i * 0.443, GY + 3.72 - 0.12 * (i % 2), HERO[2] + 3.15);
    for (const [dx, dz, h] of [[-4.6, 3, 5], [5, 2, 6.2], [-6.5, 7.5, 3.4], [4.6, 7, 3], [-1.5, -10, 8], [10, -13, 9], [-10, -12, 8]]) { snowPine(vb, HERO[0] + dx, GY, HERO[2] + dz, h); for (let k = 0; k < 14; k++) { const u = k / 14, a = k * 2.4; vl.at(HERO[0] + dx + Math.cos(a) * h * 0.3 * (1 - u * 0.75), GY + h * (0.25 + 0.7 * u), HERO[2] + dz + Math.sin(a) * h * 0.3 * (1 - u * 0.75)); } }
    for (let i = 0; i < 95; i++) { const u = 28 + rv() * 130, a = -0.75 + (rv() - 0.5) * 1.1, x = SKY[0] + 14 + Math.sin(a) * u, z = SKY[2] + 12 - Math.cos(a) * u; if (i % 5 < 3) house(x, z, i, 0.6 + (rv() - 0.5), 0.9 + rv() * 0.3); else snowPine(vb, x, GY, z, 5 + rv() * 5); }
    vb.build(this.skySet, false); lightsOf(this.skySet, vl); R.add(this.skySet);

    // ---- today: blue room, sofa, tree, big windows ----
    const mb = new Batch(), ml = new Lights();
    shell(mb, MOD, 7, 3, 3.6, wallpaper("#5a4a9a", "#53438f", "#8f7fd0"), wood("#c08a54"), "#f4f0ff"); this.mod.add(rug(MOD, 0, -0.6, 3.6, 2.6, "#e8b84a", "#fff6dc"));
    this.mod.add(fancyTree(MOD, -1.25, -2.3, 2.5, ml)); nightWindow(this.mod, mb, MOD, 0.75, 2.05, -3, 1.6, 1.4, "#e8884a");
    ml.string([MOD[0] - 3.4, 3.2, -2.85], [MOD[0], 3.15, -2.85], 0.35, 16).string([MOD[0], 3.15, -2.85], [MOD[0] + 3.4, 3.2, -2.85], 0.35, 16);
    const sofa = "#e8604a", sh2 = "#d04e3c"; bx(mb, MOD, -1.15, 0.08, -1.85, 2.3, 0.38, 0.85, sofa); bx(mb, MOD, -1.15, 0.46, -2.05, 2.3, 0.62, 0.26, sh2); for (const x of [-1.38, 1.12]) bx(mb, MOD, x, 0.08, -2.0, 0.26, 0.62, 1.05, sh2);
    bx(mb, MOD, -0.98, 0.46, -1.78, 0.36, 0.34, 0.12, "#ffd76a"); bx(mb, MOD, 0.66, 0.46, -1.78, 0.36, 0.34, 0.12, "#5ac0c8");
    present(mb, MOD, 0.95, -0.55, 0.36, 0.32, "#3f9a5a", "#ffffff"); present(mb, MOD, -1.0, -0.6, 0.4, 0.3, "#3f7fd5", "#ffd76a");
    mb.build(this.mod); lightsOf(this.mod, ml); spr(this.mod, glow("#6ac8ff", 1.6, 0.35), MOD, 0, 0.9, -0.85); R.add(this.mod);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, c = (this.use.camAt ?? camAt)(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(cam.position.distanceTo(V(...c.look)) * 0.03, 0.02, 1.5); cam.far = 8000;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const atHome = [1, 5, 9, 24].includes(id), atTable = id === 2 || id === 3, inSky = id === 4 || id === 14, atMod = id === 15, atBase = !atHome && !atTable && !inSky && !atMod, indoor = !inSky;
    const red = id === 8 ? 0.5 + 0.5 * Math.sin((t - 13.05) * 11) : 0;
    const L = id === 8 && red > 0.35 ? ALARM : atBase ? BASEL : inSky ? NIGHT : COSY, K = LOOK.day;
    cam.layers.enable(NOINK);
    const sunDir = indoor ? V(-0.35, 0.8, 0.5).normalize() : V(-0.45, 0.7, 0.55).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (indoor ? 0.75 : 1);
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 7, 10, 120), SD = Math.max(220, Rr * 1.6);
    this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = Math.max(5, SD - Rr * 1.6); sc.far = SD + Rr * 1.6; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(indoor ? "#cdb090" : "#6a62c8", this.skyMat.uniforms.c0.value);
    untone(indoor ? "#a88c70" : "#141a5a", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    this.stars.visible = inSky; this.stars.position.copy(cam.position);
    untone("#5a5cc0", this.fog.color);
    scene.fog = inSky ? this.fog : null; scene.background = null;
    this.home.visible = atHome; this.table.visible = atTable; this.deskG.visible = id !== 13; this.scopeG.visible = id === 13; this.frontG.visible = id === 12; this.base.visible = atBase; this.skySet.visible = inSky; this.mod.visible = atMod;

    this.moon.visible = this.moonGlow.visible = this.snow.visible = inSky;
    if (inSky) {
      const fw = V(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize(), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), team = id === 14;
      const dir = fw.clone().addScaledVector(rt, team ? 0.02 : 0.1); dir.y = team ? 0.05 : 0.2; dir.normalize();
      this.moon.position.copy(cam.position).addScaledVector(dir, 1500); this.moon.scale.setScalar(team ? 200 : 85); this.moon.lookAt(cam.position);
      this.moonGlow.position.copy(cam.position).addScaledVector(dir, 1490); this.moonGlow.scale.setScalar(team ? 1100 : 480);
      const pa = this.snow.geometry.attributes.position as THREE.BufferAttribute, sd = this.snow.geometry.userData.seed as Float32Array, S = team ? 30 : 22;
      for (let i = 0; i < pa.count; i++) pa.setXYZ(i, (((sd[i * 3] + t * (team ? -0.35 : 0.02)) % 1 + 1) % 1 - 0.5) * S, (((sd[i * 3 + 1] - t * 0.09) % 1 + 1) % 1 - 0.5) * S, (sd[i * 3 + 2] - 0.5) * S);
      pa.needsUpdate = true; this.snow.position.copy(focus).addScaledVector(fw, -S * 0.15);
      this.skySet.position.set(team ? (t - 27) * 2.2 * -1 : 0, 0, 0);
    }
    for (const l of this.L) l.twinkle(t);
    for (const fi of this.fires) fi(t);
    this.alarmMat.color.set("#ff2a2a").multiplyScalar(0.35 + 2.4 * red); this.alarms.forEach((g) => { g.visible = red > 0; g.scale.setScalar(1 + 5 * red); });
    this.redGlow.visible = t > REACH - 0.2 && t < PICK; this.redGlow.position.set(BASE[0] + 0.45, 1.05, BASE[2] + 0.1); this.redGlow.scale.setScalar(1.3 + 0.5 * Math.sin(t * 26));
    this.sweep.rotation.z = -t * 2.6;
    const bu = t > HO ? ((t - SLEIGH) * 0.16 + 10) % 1 : 0.5; this.blip.visible = t > SLEIGH; this.blip.position.set(BASE[0] - 0.7 + bu * 1.4, 2.65 + 0.12 * Math.sin(bu * 6), BASE[2] - 3.2);

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1), fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    const ci: CamX = { pos: cam.position, right, sun: sunDir, up, fwd, fov: cam.fov };
    const st = (this.use.stage ?? stage)(id, t, ci);
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1, sx = p.sx ?? 1, sy = p.sy ?? 1;
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, kk, p.draw);
      a2.mesh.visible = true;
      a2.mesh.position.set(p.x, p.y, p.z);
      a2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a2.mesh.scale.set((p.mirror ? -s : s) * sx, s * sy, s);
    }
    for (let i = n; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let m = 0;
    for (const p of st.fx) {
      const e = this.fx(m++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      e.mesh.scale.set(p.w, p.h, 1);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); if (p.rot) e.mesh.rotateZ(p.rot); }
    }
    for (let i = m; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < n; i++) this.actors[i].bind();
    for (let i = 0; i < m; i++) this.fxs[i].bind();
    return focus;
  }
}
