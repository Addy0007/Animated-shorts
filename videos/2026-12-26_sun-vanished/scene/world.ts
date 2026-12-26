// Sets: space (stars, Earth with city lights, tether, light streaks), the garden (day / black / moonlit / frozen), the sea floor
// under the ice, a living room with the sun in the window. f can be fractional (motion blur).
import * as THREE from "three";
import { Batch, Kit, V, addVeg, house, lam } from "../../../src/engine/build";
import { ctex, grassHD, rep } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK, LightPreset } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { globe, globeTexture } from "../../../src/library/environments/worldmap/globe";
import { snowPine } from "../../../src/library/environments/props/winter";
import { hills, seeded } from "../../../src/library/environments/scenery";
import { Lights, glow, hdr, pool, rug, tbox, wallpaper, wood } from "../../../src/library/environments/cosy";
import { FPS, V3, camAt, EAR, RIDE, MOONP, G, SEA, ROOM, POP, SNAP, MOONOFF, CLICK } from "./story";
import { CamX, MOONSKY, SKYSUN, SKYSUN4, earthAt, stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const D = LIGHTS.day, P = (o: Partial<LightPreset>): LightPreset => ({ ...D, ...o });
const DAY = P({}), SPACEL = P({ lit: [1.5, 1.4, 1.3], shade: [0.1, 0.12, 0.3] });
const BLACK = P({ lit: [0.006, 0.006, 0.012], shade: [0.003, 0.003, 0.008], lift: [0, 0, 0], charTint: [0.012, 0.012, 0.022] });
const MOONLIT = P({ lit: [0.5, 0.62, 1.15], shade: [0.12, 0.14, 0.38], lift: [0.02, 0.03, 0.1], charTint: [0.74, 0.8, 1.05] });
const DARK = P({ lit: [0.14, 0.17, 0.36], shade: [0.04, 0.05, 0.14], lift: [0.01, 0.01, 0.04], charTint: [0.42, 0.46, 0.72] });
const FROST = P({ lit: [0.62, 0.8, 1.35], shade: [0.2, 0.26, 0.6], lift: [0.04, 0.06, 0.16], charTint: [0.9, 0.96, 1.08] });
const DEEP = P({ lit: [0.75, 0.62, 0.8], shade: [0.1, 0.16, 0.36], lift: [0.02, 0.04, 0.1] });
const WARM = P({ lit: [1.5, 1.28, 0.95], shade: [0.46, 0.32, 0.4], lift: [0.08, 0.05, 0.08], charTint: [1.05, 0.98, 0.92] });
const CITIES = [-74, 41, -87, 42, -118, 34, -99, 19, -80, 26, -95, 30, -122, 38, -79, 44, -46, -23, -43, -22, -58, -34, -77, -12, -74, 5, 0, 51.5, 2, 49, 13, 52, -4, 40, 12, 42, 37, 55, 29, 41, 31, 30, 3, 6, 28, -26, 18, -34, 37, -1, 45, 25, 55, 25, 51, 35, 67, 25, 73, 19, 77, 28, 80, 13, 88, 22, 90, 24, 100, 14, 107, -6, 114, 22, 121, 31, 116, 40, 127, 37, 140, 36, 121, 14, 151, -34, 145, -38, 10, 54, 20, 52, 24, 60, 18, 59, 5, 52, 9, 45, -9, 39, 7, 51, -3, 53, -84, 34, -90, 30, -105, 40, -112, 33];

export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root);
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55); private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private stars: THREE.Points; private fog = new THREE.Fog("#04263c", 6, 26);
  private g = Object.fromEntries(["space", "day", "garden", "frost", "sea", "room"].map((k) => [k, new THREE.Group()])) as Record<"space" | "day" | "garden" | "frost" | "sea" | "room", THREE.Group>;
  private earth = globe(1.6, globeTexture("earthSV", "#62c04c", "#2f86e0")); private cities: THREE.Points; private halo = glow("#5aa8ff", 6.4, 0.55); private moon: THREE.Mesh;
  private rope: THREE.Mesh[] = []; private streaks: THREE.InstancedMesh; private sunGlow = glow("#ff5a3a", 9, 0.75); private flash = glow("#ffc83a", 16, 2.2);
  private snow: THREE.Points; private bubbles: THREE.Points; private L: Lights[] = []; private ground: THREE.Mesh; private winGlow: THREE.Object3D[] = []; private cloudM = new THREE.MeshBasicMaterial({ color: "#f4fbff", fog: false }); private moonGlow = glow("#ffe9b0", 14, 0.6);

  constructor(_kit: Kit) {
    const R = this.root, r = seeded(9);
    this.skyMat = new THREE.ShaderMaterial({ uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(-0.05, 0.5, normalize(vP).y)), 1.0); }", side: THREE.BackSide, depthWrite: false, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), this.skyMat); this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target, ...Object.values(this.g));
    const sp: THREE.Vector3[] = []; for (let i = 0; i < 1500; i++) { const a = r() * 6.283, e = Math.asin(r() * 2 - 1); sp.push(V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(2500)); }
    const dot = (size: number, c: string, att = true) => new THREE.PointsMaterial({ color: c, size, sizeAttenuation: att, transparent: true, depthWrite: false, fog: false, map: ctex("dotS", 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "#fff"); q.addColorStop(0.5, "rgba(255,255,255,.9)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) });
    this.stars = new THREE.Points(new THREE.BufferGeometry().setFromPoints(sp), dot(11, "#dfe8ff")); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    const drift = (n: number, size: number, c: string) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.userData.s = Float32Array.from({ length: n * 3 }, () => r()); const p = new THREE.Points(g, dot(size, c)); p.layers.set(NOINK); p.frustumCulled = false; R.add(p); return p; };
    this.snow = drift(700, 0.09, "#ffffff"); this.bubbles = drift(260, 0.07, "#8fe0ff");

    // ---- space ----
    const cp: THREE.Vector3[] = []; for (let i = 0; i < CITIES.length; i += 2) for (let k = 0; k < 5; k++) { const lo = ((CITIES[i] + (r() - 0.5) * 7) * Math.PI) / 180, la = ((CITIES[i + 1] + (r() - 0.5) * 6) * Math.PI) / 180; cp.push(V(Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)).multiplyScalar(1.615)); }
    const cm = dot(0.13, "#ffc04a"); cm.blending = THREE.AdditiveBlending; cm.color.multiplyScalar(2.2); this.cities = new THREE.Points(new THREE.BufferGeometry().setFromPoints(cp), cm); this.cities.layers.set(NOINK); this.earth.add(this.cities);
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 20), new THREE.MeshLambertMaterial({ color: "#c8c8d8" }));
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), hdr("#ffcf5a", 1.7)); m.layers.set(NOINK); this.rope.push(m); }
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.022, 0.022), hdr("#bfe4ff", 1.5), 90); this.streaks.frustumCulled = false; this.streaks.layers.set(NOINK);
    this.g.space.add(this.earth, this.halo, this.moon, ...this.rope, this.streaks, this.sunGlow, this.flash);

    // ---- garden: brick house, picket fence, hedge, trees, sunbed ----
    const b = new Batch(), db = new Batch(), fb = new Batch(), gx = G[0], gz = G[2];
    house(b, gx + 0.6, gz - 13, 0, 7.5, 6, 3.6, 0); house(b, gx - 9.5, gz - 15, 0, 6.5, 6, 3.6, 2); house(b, gx + 10.5, gz - 15, 0, 6.5, 6, 3.6, 4);
    for (let i = 0; i < 46; i++) { const x = -9.2 + i * 0.4; if (Math.abs(x - 0.6) < 0.5) continue; tbox(b, G, x, 0, -4.4, 0.24, 0.95, 0.06, col("#fff6e6")); b.add(new THREE.ConeGeometry(0.17, 0.16, 4).rotateY(Math.PI / 4).scale(1, 1, 0.25).translate(gx + x + 0.12, 1.03, gz - 4.37), col("#fff6e6")); tbox(fb, G, x - 0.02, 1.06, -4.45, 0.28, 0.09, 0.15, col("#f4f8ff")); }
    for (const y of [0.28, 0.68]) for (const [x, w] of [[-9.3, 9.35], [1.1, 8.2]]) tbox(b, G, x, y, -4.46, w, 0.09, 0.05, col("#f0e2cc"));
    for (const [x, z, h, k] of [[-5.6, -6.4, 5.4, "round"], [6.6, -6.6, 6.2, "fat"], [-11, -5.5, 5, "round"], [12, -7, 6, "round"]] as [number, number, number, "round" | "fat"][]) { addVeg(db, k, gx + x, 0, gz + z, h, 7 + x); snowPine(fb, gx + x, 0, gz + z, h * 0.95); }
    for (let i = 0; i < 9; i++) { const x = -8 + i * 2 + (i === 4 ? 1.5 : 0); addVeg(db, "bush", gx + x, 0, gz - 3.7, 0.8, i * 11); fb.add(new THREE.SphereGeometry(0.6, 14, 10).scale(1.3, 0.7, 0.9).translate(gx + x, 0.16, gz - 3.7), col("#eaf3ff")); }
    for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 13, z = -3.2 + r() * 4.2; if (Math.abs(x) < 1.1 && z > -1) continue; db.add(new THREE.SphereGeometry(0.05, 8, 6).translate(gx + x, 0.12, gz + z), col(["#ffffff", "#ffd23a", "#ff8ab0"][i % 3])); }
    // sunbed: striped towel, raised back, pool ring
    const bed = (y: number, z0: number, d: number, back: boolean) => { for (let i = 0; i < 6; i++) { const g = back ? new THREE.BoxGeometry(0.17, 1.0, 0.07).rotateX(-0.42).translate(gx - 0.425 + i * 0.17, 0.88, gz - 0.5) : new THREE.BoxGeometry(0.17, 0.08, d).translate(gx - 0.425 + i * 0.17, y, gz + z0); b.add(g, col(i % 2 ? "#ffffff" : "#2f9ae0")); } };
    bed(0.44, 0.3, 1.5, false); bed(0, 0, 0, true); for (const [x, z] of [[-0.45, 0.9], [0.45, 0.9], [-0.45, -0.3], [0.45, -0.3]]) tbox(b, G, x - 0.03, 0, z, 0.06, 0.42, 0.06, col("#e8dcc8"));
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8).translate(gx + 1.7, 1.15, gz - 1.0), col("#fff6e6")); for (let i = 0; i < 8; i++) b.add(new THREE.ConeGeometry(1.15, 0.5, 3, 1, true, (i / 8) * 6.283, 0.786).translate(gx + 1.7, 2.35, gz - 1.0), lam("umb" + (i % 2), () => ({ color: i % 2 ? "#ff5a5a" : "#fff6e6", side: THREE.DoubleSide })));
    fb.add(new THREE.ConeGeometry(1.18, 0.5, 20).translate(gx + 1.7, 2.42, gz - 1.0), col("#f4f8ff")); hills(db, G, 9, 60, 110, 16, 30, 5, 2.2, 4.1);
    for (const [x, w, h2] of [[-0.02, 0.36, 0.12], [0.5, 0.3, 0.1]]) fb.add(new THREE.SphereGeometry(w, 14, 8).scale(1.6, h2 / w, 1.3).translate(gx + x - 0.2, 0.5, gz + 0.3), col("#f4f8ff"));
    const rf = new THREE.BufferGeometry(), rh = 6 * 0.42; rf.setAttribute("position", new THREE.Float32BufferAttribute([-4.15, 3.5, 3.45, 4.15, 3.5, 3.45, 4.15, 3.76 + rh, 0, -4.15, 3.5, 3.45, 4.15, 3.76 + rh, 0, -4.15, 3.76 + rh, 0], 3)); rf.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); rf.computeVertexNormals(); fb.add(rf.translate(gx + 0.6, 0, gz - 13), lam("roofSnow", () => ({ color: "#eef5ff", side: THREE.DoubleSide })));
    b.build(this.g.garden); db.build(this.g.day); fb.build(this.g.frost); { const cm = this.cloudM; for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), cm), s = [5, 7, 6, 4][k]; c.scale.set(s * 1.25, s * 0.8, 2); c.position.set(gx - 60 + i * 15 + [-7, 0, 7, 12][k], 30 + (i % 3) * 17 + [0, 2, 0.6, -0.6][k], gz - 130); c.layers.set(NOINK); this.g.day.add(c); } }
    const plane = (m: THREE.Material, s: number, y: number, p: V3) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); q.rotation.x = -Math.PI / 2; q.position.set(p[0], y, p[2]); q.receiveShadow = true; return q; };
    this.ground = plane(lam("lawnSV", () => ({ map: rep(grassHD(), 60, 60) })), 400, -0.01, G); this.g.garden.add(this.ground); this.g.frost.add(plane(col("#e6efff"), 400, 0.05, G));
    for (const x of [-2.5, 2.5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), hdr("#ffb84a", 1.5)); w.position.set(gx + 0.6 + x, 1.55, gz - 9.96); w.layers.set(NOINK); const h = glow("#ffa63a", 4, 0.5); h.position.set(gx + 0.6 + x, 1.55, gz - 9.7); const pl = pool("#ffa63a", 4.5, 4, 0.3); pl.position.set(gx + 0.6 + x, 0.08, gz - 8); this.winGlow.push(w, h, pl); }
    this.moonGlow.position.set(MOONSKY[0], MOONSKY[1], MOONSKY[2] - 0.4); this.g.garden.add(...this.winGlow, this.moonGlow);

    // ---- under the ice ----
    const s = new Batch(), sl = new Lights(0.05, 0.6, ["#ff5ab0", "#ffd23a", "#5affc0", "#6ab0ff"]), rock = lam("rockSV", () => ({ map: ctex("rockSV", 512, 512, (g, q) => { g.fillStyle = "#4a4468"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(90,80,130,.5)", "rgba(40,34,70,.5)", "rgba(110,90,120,.35)"][i % 3]; g.beginPath(); g.ellipse(q() * 512, q() * 512, 8 + q() * 40, 5 + q() * 16, q() * 3, 0, 7); g.fill(); } }) }));
    const sf = new Batch(), sg = new THREE.Group(); tbox(sf, SEA, -40, 20, -40, 80, 0.85, 39, lam("iceSV", () => ({ color: "#bfe6fb" })), 0); for (let i = 0; i < 40; i++) s.add(new THREE.ConeGeometry(0.2 + r() * 0.3, 0.6 + r() * 1.8, 6).rotateX(Math.PI).translate(SEA[0] - 8 + i * 0.4, 19.7, -1.3 - r() * 2), col("#a8dcf6"));
    tbox(sf, SEA, -40, 20.85, -40, 80, 0.14, 38.9, col("#f4f8ff")); tbox(sf, SEA, -40, -0.6, -40, 80, 0.6, 50, rock, 3); sf.build(sg); sg.traverse((o) => o.layers.set(NOINK)); this.g.sea.add(sg);
    for (const [x, h, z] of [[-1.25, 1.85, -2.6], [0.15, 2.45, -2.7], [1.45, 2.0, -2.6], [-3.1, 3.2, -4.5], [3.3, 3.6, -5]]) { for (let k = 0; k < 6; k++) { const u = k / 6; s.add(new THREE.CylinderGeometry(0.42 - 0.24 * u, 0.5 - 0.24 * u, h / 6 + 0.04, 9).translate(SEA[0] + x + 0.05 * Math.sin(k * 2.2 + x), h * (u + 0.083), z + 0.04 * Math.cos(k * 3)), rock); } const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.08, 14), hdr("#ff7a2a", 2.6)); m.position.set(SEA[0] + x, h, z); m.layers.set(NOINK); const q = glow("#ff7a2a", 2.6, 0.75); q.position.set(SEA[0] + x, h + 0.15, z + 0.1); this.g.sea.add(m, q);
      for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2 + 0.1 * (k % 2), 0.03), hdr("#ff6a1a", 1.8)); c.position.set(SEA[0] + x + Math.sin(k * 1.4) * 0.28, 0.3 + k * h * 0.18, z + 0.42 - k * 0.05); c.rotation.z = Math.sin(k * 3); c.layers.set(NOINK); this.g.sea.add(c); } }
    for (let i = 0; i < 26; i++) s.add(new THREE.IcosahedronGeometry(0.16 + r() * 0.4, 0).translate(SEA[0] + (r() - 0.5) * 11, 0.02, -1.4 - r() * 4), rock);
    sl.string([SEA[0] - 3.1, 3.0, -4.2], [SEA[0] - 1.25, 2.1, -2.3], 0.4, 9).string([SEA[0] - 1.25, 1.95, -2.2], [SEA[0] + 0.15, 2.45, -2.3], 0.45, 8).string([SEA[0] + 0.15, 2.45, -2.3], [SEA[0] + 1.45, 2.05, -2.2], 0.45, 8).string([SEA[0] + 1.45, 2.05, -2.3], [SEA[0] + 3.3, 3.3, -4.6], 0.4, 9);
    s.build(this.g.sea); sl.build(this.g.sea); this.L.push(sl); const fl = pool("#ff8a3a", 7, 5, 0.55); fl.position.set(SEA[0], 0.03, -1.2); const fg = glow("#2ab0d8", 12, 0.22); fg.position.set(SEA[0], 2.5, -5); this.g.sea.add(fl, fg);

    // ---- living room, sun in the window ----
    const m = new Batch(), Z = -2.2; tbox(m, ROOM, -4, 0, Z - 0.2, 8, 3.6, 0.2, wallpaper("#2f8a94", "#2a7d88", "#8fd8d0"), 1.6); tbox(m, ROOM, -4, -0.1, Z, 8, 0.1, 7, wood("#b8783f"), 1.6); tbox(m, ROOM, -4, 0, Z, 8, 0.16, 0.05, col("#fff6e2")); this.g.room.add(rug(ROOM, -0.1, -0.7, 2.6, 1.8, "#e8a83a", "#fff0cc"));
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), new THREE.MeshBasicMaterial({ map: ctex("dayWin", 512, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#3f9cf0"); q.addColorStop(1, "#c4ecff"); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = "#fff"; for (const [x, y, k] of [[70, 330, 1], [410, 370, 1.2]]) for (const [a, c, d] of [[-34, 0, 24], [0, -14, 34], [36, 0, 26]]) { g.beginPath(); g.arc(x + a * k, y + c * k, d * k, 0, 7); g.fill(); } g.fillStyle = "#6cc04e"; g.beginPath(); g.moveTo(0, 440); g.quadraticCurveTo(160, 390, 300, 440); g.quadraticCurveTo(410, 400, 512, 430); g.lineTo(512, 512); g.lineTo(0, 512); g.fill(); }) })); wm.position.set(ROOM[0] + 0.82, 1.75, Z + 0.02); wm.layers.set(NOINK); this.g.room.add(wm);
    const f = col("#fff6e2"); tbox(m, ROOM, 0, 0.85, Z, 1.64, 0.1, 0.2, f); tbox(m, ROOM, 0, 2.55, Z, 1.64, 0.1, 0.1, f); for (const x of [0, 1.54]) tbox(m, ROOM, x, 0.95, Z, 0.1, 1.6, 0.1, f);
    for (const q of [-1, 1]) for (let i = 0; i < 4; i++) m.add(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 8).translate(ROOM[0] + 0.82 + q * (0.86 + i * 0.09), 1.62, Z + 0.14), col("#f2b43a")); m.add(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8).rotateZ(Math.PI / 2).translate(ROOM[0] + 0.82, 2.7, Z + 0.14), col("#8a4e28"));
    tbox(m, ROOM, -1.75, 1.5, Z, 0.8, 0.62, 0.05, wood("#7a4526")); tbox(m, ROOM, -1.68, 1.57, Z + 0.05, 0.66, 0.48, 0.02, col("#ffd98a")); tbox(m, ROOM, -1.9, 0, Z + 0.1, 0.9, 0.62, 0.45, wood("#8a4e28")); addVeg(m, "bush", ROOM[0] - 1.45, 0.62, Z + 0.32, 0.5, 5);
    m.build(this.g.room); const rp = pool("#ffd060", 3, 2.4, 0.6); rp.position.set(ROOM[0] + 0.35, 0.05, -0.7); const rg = glow("#ffd060", 3.4, 0.5); rg.position.set(ROOM[0] + 0.82, 1.86, Z + 0.04); this.g.room.add(rp, rg);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, c = camAt(id, f), focus = V(...c.look), G0 = this.g;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(focus); cam.rotateZ(c.roll); const dist = cam.position.distanceTo(focus);
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(dist * 0.02, 0.03, 0.4); cam.far = 6000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const space = [1, 3, 13, 14, 15, 23].includes(id), garden = (id >= 2 && id <= 12 && id !== 3) || id === 16 || id === 17, sea = id >= 18 && id <= 20, room = id === 21 || id === 22, frost = id === 16 || id === 17, night = id === 11 || id === 12 || frost, black = id === 11, moonOn = id === 12 && t < MOONOFF;
    G0.space.visible = space; G0.garden.visible = garden; G0.day.visible = garden && !frost; G0.frost.visible = frost; G0.sea.visible = sea; G0.room.visible = room;
    const L = black ? BLACK : id === 12 ? (moonOn ? MOONLIT : DARK) : frost ? FROST : sea ? DEEP : room ? WARM : id === 15 ? FROST : space ? SPACEL : DAY, K = LOOK.day, darkSpace = id === 14 || id === 15;
    const sunDir = (space ? (id === 15 ? V(-0.4, 0.8, 0.6) : V(EAR[0], EAR[1], EAR[2]).negate().add(V(0, 0, 3.2))) : room ? V(0.7, 0.8, 0.2) : id === 12 ? V(0.3, 0.75, -0.35) : V(-0.35, 0.8, 0.5)).normalize(); SUN.copy(sunDir);
    this.hemi.color.set(darkSpace ? "#5a78d8" : L.sky); this.hemi.groundColor.set(darkSpace ? "#141a3a" : L.ground); this.hemi.intensity = black ? 0.004 : darkSpace ? 0.42 : space ? 0.35 : room || sea ? 0.8 : night ? 0.3 : L.hemiI;
    this.sun.color.set(darkSpace ? "#7a98ff" : L.sunCol); this.sun.intensity = black ? 0 : darkSpace ? 0.25 : night ? 0.7 : L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 6, 9, 60), SD = 200; this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -Rr; sc.right = sc.top = Rr; sc.near = SD - Rr * 2; sc.far = SD + Rr * 2; sc.updateProjectionMatrix(); this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const [c0, c1] = black ? ["#030308", "#020206"] : sea ? ["#0a4058", "#041a34"] : space ? ["#141040", "#0c0a2c"] : room ? ["#2f8a94", "#2f8a94"] : frost ? ["#2c3f8a", "#0e1440"] : id === 12 ? (moonOn ? ["#33408e", "#141a4e"] : ["#12163a", "#080a22"]) : ["#c8ecff", "#3f9cf0"];
    untone(c0, this.skyMat.uniforms.c0.value); untone(c1, this.skyMat.uniforms.c1.value); this.sky.position.copy(cam.position); this.stars.position.copy(cam.position); this.stars.visible = space || (night && !black);
    untone("#0a4058", this.fog.color); scene.fog = sea ? this.fog : null; scene.background = null;
    this.winGlow.forEach((o) => { o.visible = frost || (id === 12 && t > 17.1); }); this.moonGlow.visible = moonOn; this.cloudM.color.set(black ? "#050509" : id === 12 ? (moonOn ? "#5a68b8" : "#232a58") : "#f4fbff");
    if (id === 17) this.winGlow.forEach((o) => { o.visible = false; });

    // space
    const earthOn = id === 3 || id === 14 || id === 15, e = id === 15 ? RIDE : id === 14 ? earthAt(t) : EAR; this.earth.visible = this.halo.visible = earthOn; this.cities.visible = darkSpace;
    this.earth.position.set(...e); this.earth.rotation.set(0.25, id === 15 ? -0.4 - t * 0.25 : -0.3 + (id === 14 ? Math.max(0, t - SNAP) * 0.5 : t * 0.12), id === 14 ? -0.12 * Math.max(0, t - SNAP) : 0); this.halo.position.set(e[0], e[1] + (id === 15 ? 0.9 : 0), e[2] - 0.6); (this.halo.material as THREE.SpriteMaterial).opacity = id === 14 ? 0.55 : 1;
    this.moon.visible = id === 14; const el = earthAt(t - 0.28); this.moon.position.set(el[0] + 2.0, el[1] + 1.3, el[2] - 0.8);
    this.rope.forEach((m, i) => { m.visible = id === 14 && t < SNAP + 0.45; if (!m.visible) return; const A = V(0, -0.42, 0), B = V(...e).add(V(-0.2, 1.55, 0)), u = Math.max(0, (t - SNAP) / 0.45), mid = V(0, 0, 0).lerpVectors(A, V(EAR[0] - 0.2, EAR[1] + 1.55, 0), 0.55); const [a, z] = i ? [B, t < SNAP ? mid : B.clone().lerp(mid, 1 - u)] : [A, t < SNAP ? mid : A.clone().lerp(mid, 1 - u)], d = z.clone().sub(a), l = Math.max(0.01, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); m.scale.set(1, l, 1); });
    this.streaks.visible = id === 15; if (id === 15) { const M = new THREE.Matrix4(); for (let i = 0; i < 90; i++) { const a = Math.sin(i * 12.99) * 43758.5, h1 = a - Math.floor(a), b = Math.sin(i * 78.2) * 12543.1, h2 = b - Math.floor(b), x = 11 - (((t * (1.1 + h2) + h1) % 1) * 22); M.makeScale(1.4 + 2.2 * h2, 1, 1).setPosition(RIDE[0] + x, -2 + 9 * h1, -5 + (i % 5 === 0 ? 7 : -5 * h2)); this.streaks.setMatrixAt(i, M); } this.streaks.instanceMatrix.needsUpdate = true; }
    const pu = id === 1 ? THREE.MathUtils.clamp((t - 0.08) / 0.74, 0, 1) : 0; this.sunGlow.visible = (id === 1 && t < POP) || id === 23 || id === 4 || id === 10; this.sunGlow.position.set(0, 0, -0.5); this.sunGlow.scale.setScalar(8 + 5 * pu); (id === 4 || id === 10 ? G0.garden : G0.space).add(this.sunGlow); if (id === 4 || id === 10) { const s = id === 4 ? SKYSUN4 : SKYSUN; this.sunGlow.position.set(s[0], s[1], s[2] - 0.5); this.sunGlow.scale.setScalar(12); }
    const fu = (t - POP) / 0.2; this.flash.visible = id === 1 && fu > 0 && fu < 1; this.flash.scale.setScalar(6 + 16 * fu); (this.flash.material as THREE.SpriteMaterial).opacity = 1 - fu;
    // drifting points
    const move = (p: THREE.Points, S: number, vx: number, vy: number, y0: number) => { const a = p.geometry.attributes.position as THREE.BufferAttribute, sd = p.geometry.userData.s as Float32Array, w = (x: number) => ((x % 1) + 1) % 1; for (let i = 0; i < a.count; i++) a.setXYZ(i, (w(sd[i * 3] + t * vx + 0.02 * Math.sin(t * 2 + i)) - 0.5) * S, (w(sd[i * 3 + 1] + t * vy) - 0.5) * S, (sd[i * 3 + 2] - 0.5) * S * 0.7); a.needsUpdate = true; p.position.set(focus.x, y0, focus.z - 0.5); };
    this.snow.visible = frost; if (frost) move(this.snow, 9, 0.12, -0.22, 3); this.bubbles.visible = sea; if (sea) move(this.bubbles, 8, 0, 0.12, Math.min(16, focus.y + 1));
    for (const l of this.L) l.twinkle(t * 1.6);

    const ax = (i: number) => V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, i), ci: CamX = { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun: sunDir };
    this.hand.show(stage(id, t, ci), cam);
    return focus;
  }
}
