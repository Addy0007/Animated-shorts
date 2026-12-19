// The sets: people + glass box (1), the country-sized cardboard box (2), the squash arena (3), the real box on a plain with a toy town (4,5,7),
// Earth from space (6) and the inside of the box (8).
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { paintCrowd } from "../../../src/library/characters/labels";
import { mountains, hills, clouds, village, skyline, patchwork, seeded } from "../../../src/library/environments/scenery";
import { stage } from "./cast";
import { FPS, camAt, WALK, GIANT, SQ, PLAIN, SPACE, ARM, BOX, EARTH_R, DOT_DIR, W_AT, L_AT, H_AT, SQUASH0, SQUASH1 } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const rnd = (() => { let s = 29; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const col = (c: string) => lam("c" + c, () => ({ color: c }));
type O = readonly [number, number, number];
const bx = (b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  b.add(boxGeo(V(o[0] + x, y, o[2] + z), V(o[0] + x + w, y + h, o[2] + z + d)), col(c));
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

/** the 12 edges of a box as bars of fixed thickness: returns the group and set(w, h, d) to resize it without fattening the bars */
const frame = (c: string, th: number) => {
  const g = new THREE.Group(), mat = col(c), bars: [THREE.Mesh, number, number, number][] = [];
  for (const a of [-1, 1]) for (const b2 of [-1, 1]) for (const ax of [0, 1, 2]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); g.add(m); bars.push([m, ax, a, b2]);
  }
  const set = (w: number, h: number, d: number) => {
    for (const [m, ax, a, b2] of bars) {
      if (ax === 0) { m.position.set(0, a * h / 2, b2 * d / 2); m.scale.set(w + th, th, th); }
      else if (ax === 1) { m.position.set(a * w / 2, 0, b2 * d / 2); m.scale.set(th, h + th, th); }
      else { m.position.set(a * w / 2, b2 * h / 2, 0); m.scale.set(th, th, d + th); }
    }
  };
  return { g, set };
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 40, 400);
  private ground: THREE.Mesh; private stars: THREE.Points; private earth = new THREE.Group();
  private sqFrame: ReturnType<typeof frame>; private walkBox = new THREE.Group();
  private dims = new THREE.Group(); private dimW: THREE.Mesh; private dimL: THREE.Mesh; private dimH: THREE.Mesh;
  private armRoom = new THREE.Group();
  private spaceGroup = new THREE.Group(); private sats = new THREE.Group(); private streaks: THREE.Mesh[] = []; private patch = new THREE.Group();

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(0.0, 0.55, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    const b = new Batch();

    // ---- 1: glass box (people scale) at the right of the walkers ----
    const gb = new THREE.Mesh(new THREE.BoxGeometry(13, 8.5, 13), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.22, depthWrite: false }));
    gb.position.set(WALK[0] + 17, 4.25, WALK[2] - 1); gb.layers.set(NOINK);
    const gf = frame("#ffffff", 0.22); gf.set(13, 8.5, 13); gf.g.position.copy(gb.position);
    this.walkBox.add(gb, gf.g); R.add(this.walkBox);
    for (let i = 0; i < 14; i++) b.add(new THREE.ConeGeometry(2.4, 6, 8).translate(WALK[0] - 30 + rnd() * 60, 3, WALK[2] - 16 - rnd() * 14), col(i % 2 ? "#3f9a4a" : "#4fb04f"));

    // ---- 2: country-sized cardboard box with brown tape, little hills ----
    const GW = 110, GH = 90;
    bx(b, GIANT, -GW / 2, 0, -GW / 2, GW, GH, GW, "#c99a62");
    bx(b, GIANT, -6, GH, -GW / 2, 12, 0.3, GW, "#e9d3a6");
    bx(b, GIANT, -6, 0, GW / 2, 12, GH, 0.4, "#e9d3a6");
    bx(b, GIANT, -GW / 2, GH - 0.1, -GW / 2, GW, 0.4, GW, "#b98a54");
    for (let i = 0; i < 40; i++) b.add(new THREE.ConeGeometry(4 + rnd() * 3, 12 + rnd() * 8, 8).translate(GIANT[0] - 200 + rnd() * 400, 6, GIANT[2] - 20 - rnd() * 200), col(i % 3 ? "#3f9a4a" : "#6fbf4a"));

    // ---- 3: squash arena: a pale floor square + the shrinking glass frame ----
    bx(b, SQ, -14, -0.5, -13, 28, 0.5, 26, "#e7efe6");
    this.sqFrame = frame("#ffffff", 0.08); this.sqFrame.g.position.set(SQ[0], 2.2, SQ[2]); R.add(this.sqFrame.g);

    // ---- 4/5/7: the real box (60 x 60 x 30 m), packed with people, dimension bars, a toy town ----
    const ct = ctex("crowd", 512, 256, (g, r) => paintCrowd(g, 512, 256, r));
    ct.wrapS = ct.wrapT = THREE.RepeatWrapping;
    const side = (rx: number, ry: number) => { const t = ct.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshBasicMaterial({ map: t }); };
    const m1 = side(3, 1.5), m2 = side(3, 1.5), mt = new THREE.MeshBasicMaterial({ color: "#7b6a8a" });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(BOX.w, BOX.h, BOX.d), [m1, m1, mt, mt, m2, m2]);
    cube.position.set(PLAIN[0], BOX.h / 2, PLAIN[2]); cube.castShadow = true; cube.layers.set(NOINK); R.add(cube);
    const pf = frame("#ffffff", 0.7); pf.set(BOX.w + 0.4, BOX.h + 0.4, BOX.d + 0.4); pf.g.position.copy(cube.position); R.add(pf.g);
    const bar = (len: number, dx: number, dy: number, dz: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(dx ? len : 1.1, dy ? len : 1.1, dz ? len : 1.1), col("#ffcc33"));
      m.castShadow = false; this.dims.add(m); return m;
    };
    this.dimW = bar(BOX.w, 1, 0, 0); this.dimW.position.set(PLAIN[0], 1.0, PLAIN[2] + BOX.d / 2 + 5);
    this.dimL = bar(BOX.d, 0, 0, 1); this.dimL.position.set(PLAIN[0] + BOX.w / 2 + 6, 1.0, PLAIN[2]);
    this.dimH = bar(BOX.h, 0, 1, 0); this.dimH.position.set(PLAIN[0] + BOX.w / 2 + 6, BOX.h / 2, PLAIN[2] + BOX.d / 2 + 6);
    R.add(this.dims);
    for (let i = 0; i < 120; i++) {
      const x = -330 + rnd() * 240, z = -220 + rnd() * 440, h = 3 + rnd() * rnd() * 16;
      bx(b, PLAIN, x, 0, z, 6 + rnd() * 6, h, 6 + rnd() * 6, ["#e8d8b8", "#c7d3e0", "#d9b8a0", "#b8c9a0", "#e0c0c8"][i % 5]);
    }
    for (let i = 0; i < 60; i++) b.add(new THREE.ConeGeometry(3, 8, 8).translate(PLAIN[0] + 90 + rnd() * 330, 4, PLAIN[2] - 360 + rnd() * 700), col(i % 2 ? "#3f9a4a" : "#4fb04f"));
    // ---- scenery: so no shot looks empty ----
    const noBox = (x: number, z: number) => Math.abs(x) < 90 && Math.abs(z) < 90;
    // 1: rolling hills + a village behind the walkers (the camera looks toward -z)
    hills(b, WALK, 9, 80, 210, 24, 46, 3, Math.PI * 0.55, Math.PI * 1.45);
    village(b, WALK, -10, -52, 8, 60, 1.2, 4); village(b, WALK, 38, -70, 6, 40, 1.4, 5);
    mountains(b, WALK, 7, 330, 420, 60, 110, 6, Math.PI * 0.6, Math.PI * 1.4);
    // 2: hills, village at the foot of the giant box, mountains far away
    hills(b, GIANT, 12, 280, 760, 60, 140, 8); village(b, GIANT, -150, 130, 9, 90, 1.6, 9); village(b, GIANT, 140, 110, 9, 90, 1.6, 10);
    village(b, GIANT, 20, 190, 6, 60, 1.6, 12); mountains(b, GIANT, 16, 1500, 2300, 260, 520, 11);
    // 3: a city skyline all round the squash arena, trees between
    skyline(b, SQ, 34, 52, 125, 14, 62, 21); hills(b, SQ, 10, 150, 260, 26, 50, 22);
    for (let i = 0; i < 26; i++) { const a = i * 0.9, rr = 40 + (i % 5) * 4; b.add(new THREE.ConeGeometry(2.4, 7, 8).translate(SQ[0] + Math.sin(a) * rr, 3.5, SQ[2] + Math.cos(a) * rr), col(i % 2 ? "#3f9a4a" : "#4fb04f")); }
    // 4/5/7: farmland to the horizon, villages, a river, a windmill, hills and mountains
    patchwork(b, PLAIN, 130, 1000, (x, z) => (Math.abs(x) < 110 && Math.abs(z) < 110) || (x > -400 && x < -60 && Math.abs(z) < 260), 23);
    village(b, PLAIN, 300, -230, 12, 80, 1.5, 24); village(b, PLAIN, -520, 340, 10, 70, 1.5, 25); village(b, PLAIN, 430, 380, 10, 70, 1.5, 26); village(b, PLAIN, -60, -420, 9, 80, 1.5, 27);
    bx(b, PLAIN, -1200, 0, -560, 2400, 0.35, 36, "#5aa5f0"); bx(b, PLAIN, 200, 0, -880, 36, 0.35, 700, "#5aa5f0");
    bx(b, PLAIN, 285, 0, 210, 9, 36, 9, "#f6ecd2"); for (const [ax, ay] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) bx(b, PLAIN, 289.5 + ax * 11 - 0.6 + (ax ? 0 : 0), 36 + ay * 11 - 0.6 + 0, 218, ax ? 22 : 1.2, ay ? 22 : 1.2, 1.2, "#d8473f");
    hills(b, PLAIN, 22, 600, 1500, 40, 110, 28); mountains(b, PLAIN, 22, 1600, 2500, 240, 560, 29);
    b.build(R);
    const cg = new THREE.Group(); R.add(cg);
    clouds(cg, WALK, 14, 40, 900, 70, 150, 31); clouds(cg, GIANT, 18, 200, 2000, 170, 360, 32, 2); clouds(cg, SQ, 12, 60, 700, 80, 150, 33);
    clouds(cg, PLAIN, 34, 150, 2300, 140, 330, 34, 2);

    // ground (one big plane under every set)
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(60000, 6000), lam("boxGround", () => ({ color: "#7cc65a" })));
    gm.rotation.x = -Math.PI / 2; gm.position.set(7500, -0.02, 0); gm.receiveShadow = true; this.ground = gm; R.add(gm);

    // ---- 6: Earth (painted globe, soft atmosphere, tiny box on the surface) ----
    const dirUV = (d: number[]) => { const th = Math.acos(d[1]), ph = Math.atan2(d[2], -d[0]); return [ph / (2 * Math.PI), th / Math.PI]; };
    const [du, dv] = dirUV(DOT_DIR);
    const et = ctex("earth", 1024, 512, (g, r) => {
      g.fillStyle = "#2f7fd0"; g.fillRect(0, 0, 1024, 512);
      const land = (u: number, v: number, s: number, n = 14) => { g.fillStyle = "#58b84a"; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(u * 1024 + (r() - 0.5) * s * 1.4, v * 512 + (r() - 0.5) * s * 0.9, s * (0.3 + r() * 0.4), s * (0.2 + r() * 0.3), r() * 3, 0, 7); g.fill(); } };
      land(du, dv, 150, 24); land((du + 0.5) % 1, 0.4, 130, 18); land((du + 0.25) % 1, 0.62, 80, 12); land((du + 0.78) % 1, 0.35, 90, 12);
      g.fillStyle = "#e8f1fb"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
      g.globalAlpha = 0.55; g.fillStyle = "#ffffff"; for (let i = 0; i < 40; i++) { const cx0 = r() * 1024, cy0 = 60 + r() * 392; if (Math.abs(cx0 / 1024 - du) < 0.1 && Math.abs(cy0 / 512 - dv) < 0.12) continue; g.beginPath(); g.ellipse(cx0, cy0, 30 + r() * 60, 6 + r() * 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    });
    const eg = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 96, 64), new THREE.MeshLambertMaterial({ map: et }));
    eg.castShadow = false; eg.receiveShadow = false;
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.045, 64, 48), new THREE.MeshBasicMaterial({ color: "#8cc8ff", transparent: true, opacity: 0.2, side: THREE.BackSide, depthWrite: false }));
    atmo.layers.set(NOINK);
    const dotBox = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.4), new THREE.MeshBasicMaterial({ color: "#ffdd33" }));
    dotBox.position.set(...(DOT_DIR.map((v) => v * (EARTH_R + 0.08)) as [number, number, number])); dotBox.lookAt(dotBox.position.clone().multiplyScalar(2));
    // a patch of tiny land around the box, so the first second of the zoom is not a flat green wall (follows the planet's curve)
    const N: [number, number, number] = DOT_DIR, nv = new THREE.Vector3(...N);
    this.patch.position.copy(nv.clone().multiplyScalar(EARTH_R)); this.patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), nv);
    const pr = seeded(51), onSurf = (x: number, z: number) => -(x * x + z * z) / (2 * EARTH_R);
    const put = (geo: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(geo, col(c)); m.position.set(x, onSurf(x, z) + y, z); m.castShadow = true; this.patch.add(m); return m; };
    for (let i = 0; i < 130; i++) {
      const a = pr() * 6.283, rr = 0.9 + pr() * 9, x = Math.cos(a) * rr, z = Math.sin(a) * rr, k = 0.4 + pr() * 0.9;
      if (i % 5 === 0) { put(new THREE.BoxGeometry(0.8 * k, 0.5 * k, 0.8 * k), "#f1e2c0", x, 0.25 * k, z); put(new THREE.ConeGeometry(0.62 * k, 0.4 * k, 4).rotateY(0.785), "#c0504a", x, 0.7 * k, z); }
      else if (i % 7 === 0) put(new THREE.CylinderGeometry(0.9 * k, 0.9 * k, 0.04, 16), "#5aa5f0", x, 0.02, z);
      else if (i % 4 === 0) put(new THREE.BoxGeometry(2 * k, 0.05, 1.2 * k), ["#b5d65a", "#d9c95a", "#6fb04a"][i % 3], x, 0.025, z);
      else put(new THREE.ConeGeometry(0.25 * k, 0.8 * k, 8), i % 2 ? "#3f9a4a" : "#4fb04f", x, 0.4 * k, z);
    }
    for (let i = 0; i < 6; i++) put(new THREE.ConeGeometry(1.6 + pr(), 3 + 2 * pr(), 6), "#8d9fba", Math.cos(i * 1.05) * 14, 1.5, Math.sin(i * 1.05) * 14);
    this.earth.add(eg, atmo, dotBox, this.patch); this.earth.position.set(...SPACE); R.add(this.earth);
    const sp = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = Math.asin(rnd() * 2 - 1), d = 3000; sp[i * 3] = SPACE[0] + Math.cos(a) * Math.cos(e) * d; sp[i * 3 + 1] = Math.sin(e) * d; sp[i * 3 + 2] = SPACE[2] + Math.sin(a) * Math.cos(e) * d; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    // more sky: bigger coloured stars, a nebula, a moon, Mars, a ringed planet, satellites and shooting stars
    const sp2 = new Float32Array(260 * 3), cl2 = new Float32Array(260 * 3), pal = [[1, 0.85, 0.7], [0.7, 0.85, 1], [1, 1, 1], [1, 0.7, 0.7]];
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, e = Math.asin(rnd() * 2 - 1), d = 2900, c = pal[i % 4]; sp2[i * 3] = SPACE[0] + Math.cos(a) * Math.cos(e) * d; sp2[i * 3 + 1] = Math.sin(e) * d; sp2[i * 3 + 2] = SPACE[2] + Math.sin(a) * Math.cos(e) * d; cl2.set(c, i * 3); }
    const sg2 = new THREE.BufferGeometry(); sg2.setAttribute("position", new THREE.BufferAttribute(sp2, 3)); sg2.setAttribute("color", new THREE.BufferAttribute(cl2, 3));
    const st2 = new THREE.Points(sg2, new THREE.PointsMaterial({ size: 4.2, sizeAttenuation: false, vertexColors: true, fog: false })); st2.layers.set(NOINK); st2.frustumCulled = false; this.spaceGroup.add(st2);
    const neb = (key: string, c0: string, x: number, y: number, size: number) => {
      const tx = ctex(key, 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, opacity: 0.8 }));
      m.position.set(SPACE[0] + x, y, SPACE[2] - 1500); m.layers.set(NOINK); this.spaceGroup.add(m);
    };
    neb("nebA", "rgba(150,70,220,0.55)", -260, 190, 1100); neb("nebB", "rgba(60,120,255,0.5)", 330, -140, 1200); neb("nebC", "rgba(255,90,150,0.4)", 40, 520, 900); neb("nebD", "rgba(60,220,200,0.35)", -330, -330, 900);
    const moonTx = ctex("moon", 512, 256, (g, r) => { g.fillStyle = "#b8b8c2"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 256, rd = 4 + r() * 22; g.fillStyle = "rgba(110,110,125,0.55)"; g.beginPath(); g.arc(x, y, rd, 0, 7); g.fill(); g.fillStyle = "rgba(220,220,230,0.5)"; g.beginPath(); g.arc(x - rd * 0.2, y - rd * 0.2, rd * 0.7, 0, 7); g.fill(); } });
    const moon = new THREE.Mesh(new THREE.SphereGeometry(16, 40, 28), new THREE.MeshLambertMaterial({ map: moonTx })); moon.position.set(SPACE[0] - 64, 128, SPACE[2] - 110);
    const mars = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 24), new THREE.MeshLambertMaterial({ color: "#d9683c" })); mars.position.set(SPACE[0] + 84, -48, SPACE[2] - 230);
    const sat = new THREE.Mesh(new THREE.SphereGeometry(24, 40, 28), new THREE.MeshLambertMaterial({ color: "#e3c58c" })); sat.position.set(SPACE[0] + 96, 150, SPACE[2] - 560);
    const ring = new THREE.Mesh(new THREE.RingGeometry(32, 52, 64), new THREE.MeshBasicMaterial({ color: "#d8c08a", side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); ring.position.copy(sat.position); ring.rotation.x = -1.25; ring.rotation.y = 0.25;
    this.spaceGroup.add(moon, mars, sat, ring);
    for (let k = 0; k < 3; k++) {
      const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.2), col("#d8dce8"));
      const pn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 5.6).translate(0, 0, 0), col("#2f5fc9")); pn.scale.set(8, 8, 1); g.add(body, pn);
      g.position.set(EARTH_R * 1.28, 0, 0); const a = new THREE.Group(); a.rotation.set(0.5 * k - 0.4, k * 2.1, 0.3 * k); const b2 = new THREE.Group(); b2.rotation.y = k * 2.1; b2.add(g); a.add(b2); this.sats.add(a);
    }
    this.sats.position.set(...SPACE); this.spaceGroup.add(this.sats);
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.9), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, fog: false })); m.rotation.z = Math.atan2(120, 330) + Math.PI; m.layers.set(NOINK); m.visible = false; this.streaks.push(m); this.spaceGroup.add(m); }
    R.add(this.spaceGroup);

    // ---- 8: inside the box: back wall, floor, two seats with a shared armrest, glass side ----
    const rb = new Batch();
    rb.add(boxGeo(V(ARM[0] - 8, -0.1, ARM[2] - 8), V(ARM[0] + 8, 0, ARM[2] + 4)), col("#55586a"));
    rb.add(boxGeo(V(ARM[0] - 8, 0, ARM[2] - 8.2), V(ARM[0] + 8, 8, ARM[2] - 8)), col("#8a8fa8"));
    bx(rb, ARM, -1.55, 0.2, -0.5, 3.1, 0.5, 1.0, "#c9373a");           // seat cushion (shared bench)
    bx(rb, ARM, -1.55, 0.7, -0.9, 3.1, 0.9, 0.35, "#a82d30");           // seat back
    bx(rb, ARM, -0.14, 0.7, -0.45, 0.28, 0.12, 0.9, "#2e2a2c");         // THE armrest
    bx(rb, ARM, -1.7, 0.7, -0.45, 0.16, 0.12, 0.9, "#2e2a2c"); bx(rb, ARM, 1.54, 0.7, -0.45, 0.16, 0.12, 0.9, "#2e2a2c");
    for (let r = 0; r < 3; r++) bx(rb, ARM, -6, 0.0, -1.7 - r * 0.9, 12, 0.18 + r * 0.55, 0.9, r % 2 ? "#8a2a2c" : "#a82d30");
    // windows, posters and stripes on the walls so the inside of the box is not a blank grey wall
    for (let i = -3; i <= 3; i++) { bx(rb, ARM, i * 2.2 - 0.8, 2.3, -7.97, 1.6, 1.7, 0.04, "#2e2a2c"); bx(rb, ARM, i * 2.2 - 0.7, 2.4, -7.93, 1.4, 1.5, 0.04, "#bfe8ff"); bx(rb, ARM, i * 2.2 - 0.25, 2.4, -7.9, 0.7, 0.5, 0.04, "#ffffff"); }
    for (let i = -4; i <= 4; i++) bx(rb, ARM, i * 1.8 - 0.4, 0, -7.98, 0.8, 1.9, 0.03, i % 2 ? "#7a7f99" : "#9aa0b8");
    bx(rb, ARM, -8, 0, -8, 0.2, 8, 12, "#7a7f99"); bx(rb, ARM, 7.8, 0, -8, 0.2, 8, 12, "#7a7f99");
    for (let i = 0; i < 5; i++) { bx(rb, ARM, -5.6 + i * 2.8, 5.2, -7.9, 1.6, 0.25, 0.3, "#fff6d6"); bx(rb, ARM, -5.6 + i * 2.8 + 0.7, 5.5, -7.9, 0.06, 2.5, 0.06, "#2e2a2c"); }
    for (const [x, tx] of [[-3.2, "MIND THE ARMREST"], [3.0, "NO GAPS"]] as [number, string][]) {
      const post = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), new THREE.MeshBasicMaterial({ map: ctex("poster" + tx, 256, 170, (g) => { g.fillStyle = "#fff6d6"; g.fillRect(0, 0, 256, 170); g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 162); g.fillStyle = "#d8473f"; g.fillRect(20, 20, 216, 14); g.fillStyle = "#241726"; g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText(tx.split(" ").slice(0, 2).join(" "), 128, 90); g.fillText(tx.split(" ").slice(2).join(" ") || "!", 128, 132); }) }));
      post.position.set(ARM[0] + x, 4.1, ARM[2] - 7.85); this.armRoom.add(post);
    }
    rb.build(this.armRoom);
    this.armRoom.visible = true; R.add(this.armRoom);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    // a generous near plane: a coarse depth buffer made thin floors z-fight (the green flicker)
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(cam.position.distanceTo(V(...c.look)) * 0.04, 0.08, 40); cam.far = 8000;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const space = id === 6, indoor = id === 8, big = id === 2 || id === 4 || id === 5 || id === 7;
    cam.layers.enable(NOINK);
    const sunDir = space ? V(0.35, 0.3, 0.9).normalize() : indoor ? V(-0.3, 0.8, 0.7).normalize() : V(0.55, 0.75, 0.45).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : space ? 0.7 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = space ? 3.2 : indoor ? L.sunI * 0.7 : L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, big ? 700 : 160), SD = Math.max(220, Rr * 1.6);
    this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = Math.max(5, SD - Rr * 1.6); sc.far = SD + Rr * 1.6; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(space ? "#05070f" : indoor ? "#cdbfa4" : "#cfeaff", this.skyMat.uniforms.c0.value);
    untone(space ? "#0b1230" : indoor ? "#a89c88" : "#5aa5f0", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = big ? 500 : 40; this.fog.far = big ? 5000 : 400;
    scene.fog = space || indoor ? null : this.fog; scene.background = null;
    this.ground.visible = !space && !indoor; this.ground.position.y = id === 3 ? -0.5 : -0.02;
    this.stars.visible = space; this.earth.visible = space;
    this.armRoom.visible = indoor;
    this.walkBox.visible = id === 1;
    this.sqFrame.g.visible = id === 3;
    const k = ease((t - SQUASH0) / (SQUASH1 - SQUASH0));
    this.sqFrame.set(34 + (6.8 - 34) * k, 4.4 + (4.2 - 4.4) * k, 30 + (5.8 - 30) * k);
    this.dims.visible = id === 4 || id === 5;
    this.dimW.visible = t >= W_AT; this.dimL.visible = t >= L_AT; this.dimH.visible = t >= H_AT;
    const grow = (m: THREE.Mesh, t0: number, ax: "x" | "y" | "z") => { const u = ease((t - t0) / 0.5); m.scale[ax] = Math.max(0.001, u); };
    grow(this.dimW, W_AT, "x"); grow(this.dimL, L_AT, "z"); grow(this.dimH, H_AT, "y");
    this.earth.rotation.y = 0;
    this.spaceGroup.visible = space; this.sats.rotation.y = t * 0.45;
    this.streaks.forEach((m, k) => {
      const t0 = [27.3, 28.5, 29.4][k], dt = t - t0, on = space && dt > 0 && dt < 0.5;
      m.visible = on;
      if (on) m.position.set(SPACE[0] + [90, 20, -40][k] - 330 * dt, [90, 30, 120][k] - 120 * dt, SPACE[2] - 250);
    });

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1;
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, kk, p.draw);
      a2.mesh.visible = true;
      a2.mesh.position.set(p.x, p.y, p.z);
      a2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a2.mesh.scale.set(p.mirror ? -s : s, s, s);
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
    void sm; void GIANT;
    return focus;
  }
}
