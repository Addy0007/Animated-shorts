// The sets: prehistoric valley (origin), Earth in space, the impact coast, a 1982 museum room, a kitchen window today.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, house } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN, SU } from "../../../src/engine/cards";
import { stage, ROCK } from "./cast";
import { FPS, camAt, SPACE, IMPACT, LAB, HOME, HIT, SOOT, SAFE } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const rnd = (() => { let s = 23; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const flat = (c: string) => { const m = new THREE.MeshBasicMaterial({ color: c, fog: false }); return m; };
const earthTex = (red: boolean) => ctex(red ? "globeRed" : "globe", 1024, 512, (g) => {
  g.fillStyle = "#2f7fd0"; g.fillRect(0, 0, 1024, 512);
  const blob = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI * 2, k = r * (0.7 + 0.5 * Math.abs(Math.sin(i * 2.7 + x))); g.lineTo(x + Math.cos(a) * k * 1.3, y + Math.sin(a) * k * 0.85); }
    g.fill();
  };
  for (const [x, y, r] of [[150, 160, 85], [240, 320, 62], [480, 140, 55], [520, 280, 82], [700, 150, 110], [860, 350, 55], [380, 90, 30], [960, 200, 40]]) { blob(x, y, r + 7, "#7ccbe0"); blob(x, y, r, "#63ad4f"); blob(x + 12, y - 8, r * 0.45, "#c9b86a"); }
  if (red) for (const [x, y, r] of [[230, 240, 30], [520, 250, 34], [700, 130, 40], [160, 150, 26]]) blob(x, y, r, "#d8473f"); // ~13% "oil-rich" ground
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
});
const rockGeo = () => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.16 * Math.sin(v.x * 5.1 + v.y * 2.3) * Math.cos(v.z * 4.2) + 0.08 * Math.sin(v.y * 11 + v.x * 7);
    p.setXYZ(i, v.x * k, v.y * k * 0.85, v.z * k);
  }
  g.computeVertexNormals(); return g;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private wides: Actor[] = [];
  private fxs: Fx[] = [];
  private WIDE = (() => { const g = new THREE.PlaneGeometry(1500 * SU, 1000 * SU); g.translate(0, 475 * SU, 0); return g; })();
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#f3dcb8", 40, 420);
  private stars: THREE.Points;
  private earth = new THREE.Group(); private globe: THREE.Mesh; private texA: THREE.Texture; private texB: THREE.Texture;
  private rock: THREE.Mesh;
  private land!: THREE.Mesh;
  private trees: { g: THREE.Group; trunk: THREE.MeshLambertMaterial; leaf: THREE.MeshLambertMaterial; axis: THREE.Vector3; at: number; seed: number }[] = [];
  private fire: THREE.Mesh; private fireOut: THREE.Mesh; private ring: THREE.Mesh; private sunDisc: THREE.Mesh;

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(0.0, 0.55, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    const ground = (x: number, z: number, c: string, size = 1600, y = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), col(c));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; R.add(m);
    };
    const cycad = (b: Batch, x: number, z: number, h: number) => {
      b.add(new THREE.CylinderGeometry(0.28, 0.45, h, 7), col("#8a5a3a"), new THREE.Matrix4().makeTranslation(x, h / 2, z));
      for (let k = 0; k < 7; k++) b.add(new THREE.ConeGeometry(0.6, 3.8, 4).rotateZ(-Math.PI / 2 - 0.3).translate(1.7, -0.2, 0), col(k % 2 ? "#4f9a4a" : "#3f8a4a"),
        new THREE.Matrix4().makeRotationY((k / 7) * Math.PI * 2 + x).setPosition(x, h, z));
    };

    // ---- prehistoric valley ----
    ground(0, 0, "#8cbf5a");
    const b = new Batch();
    for (let i = 0; i < 30; i++) cycad(b, (rnd() - 0.5) * 90, -14 - rnd() * 70, 5 + rnd() * 5);
    for (let i = 0; i < 18; i++) { const s = 0.6 + rnd() * 1.6; b.add(new THREE.DodecahedronGeometry(s, 0), col(i % 2 ? "#9a9088" : "#857a74"), new THREE.Matrix4().makeTranslation((rnd() - 0.5) * 40, s * 0.4, -6 - rnd() * 30)); }
    for (const [x, sx, sy, c] of [[-120, 110, 38, "#6f9f4a"], [30, 140, 52, "#7aa852"], [170, 90, 34, "#6f9f4a"]] as [number, number, number, string][])
      b.add(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), col(c), new THREE.Matrix4().compose(V(x, -1, -230), new THREE.Quaternion(), V(sx, sy, 50)));
    b.add(new THREE.ConeGeometry(48, 62, 24, 1, true), col("#7a5a48"), new THREE.Matrix4().makeTranslation(-40, 30, -160));
    b.add(new THREE.CylinderGeometry(9, 11, 3, 24), col("#ff7a2e"), new THREE.Matrix4().makeTranslation(-40, 60, -160));
    b.build(R);

    // ---- impact coast: dry land, the sea, a sun to cover ----
    ground(IMPACT[0], -900, "#2f9fc0", 1600, -0.05);
    this.land = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), lam("impactLand", () => ({ color: "#c9b27a" })));
    this.land.rotation.x = -Math.PI / 2; this.land.position.set(IMPACT[0], 0, 400); this.land.receiveShadow = true; R.add(this.land);
    // trees as separate objects: the shockwave knocks each one over and chars it as it passes
    for (let i = 0; i < 26; i++) {
      const x = IMPACT[0] + (rnd() - 0.5) * 80, z = 10 - rnd() * 60, h = 4 + rnd() * 5, g = new THREE.Group();
      const trunk = lam(`itrunk${i}`, () => ({ color: "#8a5a3a" })), leaf = lam(`ileaf${i}`, () => ({ color: "#4f9a4a" }));
      const add = (geo: THREE.BufferGeometry, m: THREE.Material, M: THREE.Matrix4) => { const o = new THREE.Mesh(geo, m); o.applyMatrix4(M); o.castShadow = true; o.receiveShadow = true; g.add(o); };
      add(new THREE.CylinderGeometry(0.28, 0.45, h, 7), trunk, new THREE.Matrix4().makeTranslation(0, h / 2, 0));
      for (let k = 0; k < 7; k++) add(new THREE.ConeGeometry(0.6, 3.8, 4).rotateZ(-Math.PI / 2 - 0.3).translate(1.7, -0.2, 0), leaf,
        new THREE.Matrix4().makeRotationY((k / 7) * Math.PI * 2 + x).setPosition(0, h, 0));
      g.position.set(x, 0, z); R.add(g);
      const dx = x - (IMPACT[0] - 10), dz = z + 120, r = Math.hypot(dx, dz);
      const fx = Math.sign(dx || 1) * (0.8 + 0.3 * rnd()), fz = 0.35, fl = Math.hypot(fx, fz); // tip sideways (reads as fallen from the camera)
      this.trees.push({ g, trunk: trunk as THREE.MeshLambertMaterial, leaf: leaf as THREE.MeshLambertMaterial, axis: V(fz / fl, 0, -fx / fl), at: HIT + ((r - 5) / 160) * 1.8, seed: rnd() });
    }
    this.sunDisc = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), flat("#ffe680"));
    this.sunDisc.position.set(IMPACT[0] + 30, 95, -330); this.sunDisc.layers.set(NOINK); R.add(this.sunDisc);
    this.fire = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), flat("#ffd34a"));
    this.fireOut = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff7a2e", transparent: true, opacity: 0.55, fog: false }));
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 80), new THREE.MeshBasicMaterial({ color: "#fff1c8", transparent: true, fog: false }));
    this.ring.rotation.x = -Math.PI / 2;
    for (const m of [this.fire, this.fireOut, this.ring]) { m.position.set(IMPACT[0] - 10, 0, -120); m.layers.set(NOINK); R.add(m); }

    // ---- space ----
    this.texA = earthTex(false); this.texB = earthTex(true);
    this.globe = new THREE.Mesh(new THREE.SphereGeometry(8, 64, 48), new THREE.MeshLambertMaterial({ map: this.texA }));
    this.earth.add(this.globe); this.earth.position.set(...SPACE); R.add(this.earth);
    const sp = new Float32Array(2500 * 3);
    for (let i = 0; i < 2500; i++) { sp[i * 3] = SPACE[0] + (rnd() - 0.3) * 600; sp[i * 3 + 1] = (rnd() - 0.5) * 500; sp[i * 3 + 2] = -60 - rnd() * 200; }
    this.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: "#ffffff", size: 1.1, fog: false }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.rock = new THREE.Mesh(rockGeo(), col("#6b5a4e")); this.rock.castShadow = false; R.add(this.rock);

    // ---- 1982 museum room ----
    const lb = new Batch(), [Lx, , Lz] = LAB;
    lb.add(boxGeo(V(Lx - 6, -0.1, Lz - 3), V(Lx + 6, 0, Lz + 8)), col("#d9cdb8"));
    lb.add(boxGeo(V(Lx - 6, 0, Lz - 3), V(Lx + 6, 5, Lz - 2.8)), col("#3f6f8c"));
    lb.add(boxGeo(V(Lx - 6, 0.0, Lz - 2.8), V(Lx + 6, 0.9, Lz - 2.7)), col("#2f566e"));
    for (const s of [-1, 1]) lb.add(boxGeo(V(Lx + s * 6 - 0.2, 0, Lz - 3), V(Lx + s * 6, 5, Lz + 8)), col("#477a96"));
    lb.add(boxGeo(V(Lx + 0.12, 0, Lz - 0.33), V(Lx + 0.78, 0.9, Lz + 0.33)), col("#e8e2d8"));
    lb.add(boxGeo(V(Lx + 0.06, 0.9, Lz - 0.39), V(Lx + 0.84, 0.96, Lz + 0.39)), col("#cfc6b8"));
    for (const [x, w, h] of [[-3.6, 1.4, 1.0], [2.6, 1.2, 1.4]]) { // framed fossils on the wall
      lb.add(boxGeo(V(Lx + x - w / 2, 1.8, Lz - 2.8), V(Lx + x + w / 2, 1.8 + h, Lz - 2.72)), col("#c99a62"));
      lb.add(boxGeo(V(Lx + x - w / 2 + 0.1, 1.9, Lz - 2.72), V(Lx + x + w / 2 - 0.1, 1.7 + h, Lz - 2.7)), col("#efe6d2"));
    }
    lb.build(R);

    // ---- kitchen window, today ----
    const hb = new Batch(), [Hx, , Hz] = HOME, wz = Hz - 2.4;
    hb.add(boxGeo(V(Hx - 5, -0.1, wz), V(Hx + 5, 0, Hz + 6)), col("#c99a62"));
    const wall = "#f3e3c8";
    hb.add(boxGeo(V(Hx - 5, 0, wz - 0.15), V(Hx - 0.8, 3, wz)), col(wall));
    hb.add(boxGeo(V(Hx + 0.8, 0, wz - 0.15), V(Hx + 5, 3, wz)), col(wall));
    hb.add(boxGeo(V(Hx - 0.8, 0, wz - 0.15), V(Hx + 0.8, 0.9, wz)), col(wall));
    hb.add(boxGeo(V(Hx - 0.8, 2.1, wz - 0.15), V(Hx + 0.8, 3, wz)), col(wall));
    for (const [x0, y0, x1, y1] of [[-0.86, 0.84, 0.86, 0.92], [-0.86, 2.08, 0.86, 2.16], [-0.86, 0.84, -0.78, 2.16], [0.78, 0.84, 0.86, 2.16], [-0.03, 0.9, 0.03, 2.1]])
      hb.add(boxGeo(V(Hx + x0, y0, wz - 0.02), V(Hx + x1, y1, wz + 0.04)), col("#ffffff"));
    hb.add(boxGeo(V(Hx - 0.95, 0.86, wz - 0.42), V(Hx + 0.95, 0.94, wz - 0.12)), col("#e9e4da")); // sill outside
    hb.add(boxGeo(V(Hx - 0.95, 0.88, wz), V(Hx + 0.95, 0.94, wz + 0.16)), col("#ffffff"));         // sill inside
    for (const s of [-1, 1]) hb.add(boxGeo(V(Hx + s * 5 - 0.15, 0, wz), V(Hx + s * 5, 3, Hz + 6)), col("#efd9b8"));
    hb.add(boxGeo(V(Hx - 1.0, 0.74, Hz - 1.7), V(Hx + 0.5, 0.8, Hz - 0.9)), col("#a8744a")); // table
    for (const [x, z] of [[-0.95, -1.65], [0.45, -1.65], [-0.95, -0.95], [0.45, -0.95]]) hb.add(boxGeo(V(Hx + x - 0.03, 0, Hz + z - 0.03), V(Hx + x + 0.03, 0.74, Hz + z + 0.03)), col("#8a5a3a"));
    ground(Hx, Hz - 30, "#8cbf5a", 200, -0.3);
    for (let i = 0; i < 6; i++) house(hb, Hx - 14 + i * 6.5, Hz - 24 - (i % 2) * 4, 0, 5.5, 6, 5 + (i % 3), i + 2);
    hb.build(R);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.12, depthWrite: false }));
    glass.position.set(Hx, 1.5, wz + 0.01); glass.layers.set(NOINK); R.add(glass);
  }

  private actor(list: Actor[], i: number, geo?: THREE.BufferGeometry) { while (list.length <= i) list.push(new Actor(this.root, geo)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const inSpace = id === 2 || id === 3 || id === 6, coast = id === 4 || id === 5, indoor = id === 11 || id === 12 || id >= 14;
    const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
    const dark = id === 5 ? ease((t - SOOT) / 1.6) : 0;
    cam.layers.enable(NOINK);
    const sunDir = inSpace ? V(-0.5, 0.45, 0.75).normalize() : indoor ? V(-0.4, 0.7, 0.6).normalize() : V(0.55, 0.75, 0.45).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(inSpace ? "#33406b" : L.ground); this.hemi.intensity = (inSpace ? 0.5 : indoor ? 0.9 : L.hemiI) * (1 - 0.5 * dark);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (1 - 0.75 * dark);
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 160);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    const dim = 1 - 0.6 * dark;
    TONE.uLitCol.value.set(L.lit[0] * dim, L.lit[1] * dim, L.lit[2] * dim); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (1 - 0.4 * dark);
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const skyLo = inSpace ? "#24235c" : coast ? "#ffd7a0" : indoor ? "#cfe6ff" : "#ffdcae";
    const skyHi = inSpace ? "#0b0b26" : indoor ? "#6aa4e6" : "#5f9fe0";
    const c0 = untone(skyLo, this.skyMat.uniforms.c0.value), c1 = untone(skyHi, this.skyMat.uniforms.c1.value);
    if (dark > 0) { const dk = new THREE.Color(); c0.lerp(untone("#5a4a48", dk), dark); c1.lerp(untone("#2a2228", dk), dark); }
    this.sky.position.copy(cam.position);
    untone(coast ? "#f0d2a8" : "#f3dcb8", this.fog.color);
    if (dark > 0) this.fog.color.lerp(untone("#4a3e40", new THREE.Color()), dark);
    this.fog.near = coast ? 80 : 40; this.fog.far = coast ? 600 : 420;
    scene.fog = inSpace || indoor ? null : this.fog; scene.background = null;
    this.stars.visible = inSpace;

    // ---- Earth, rock, impact ----
    this.globe.material = this.globe.material as THREE.MeshLambertMaterial;
    (this.globe.material as THREE.MeshLambertMaterial).map = id === 6 ? this.texB : this.texA;
    this.earth.rotation.y = id === 6 ? -0.2 : -0.9 + t * 0.05;
    let rp: [number, number, number] | null = null, rs = 1;
    if (id === 1 && t > 0.1 && t < 2.6) { rp = ROCK.hook(t); rs = 3.2; }
    else if (id === 2) { rp = ROCK.space(t); rs = 1.1; }
    else if (id === 3) { rp = [SPACE[0] + 57.7 - 0.3 * (t - 6.33), 0, -0.6]; rs = 1.9; }
    else if (id === 4 && t < HIT) { rp = ROCK.fall(t); rs = 7; }
    else if (id === 6 && t < SAFE) { rp = ROCK.safe(t); rs = 0.32; }
    this.rock.visible = !!rp;
    if (rp) { this.rock.position.set(...rp); this.rock.scale.setScalar(rs); this.rock.rotation.set(t * 1.3, t * 0.9, 0.4); }
    const a = id === 4 && t >= HIT ? 1 - (1 - Math.min(1, (t - HIT) / 1.1)) ** 3 : 0;
    this.fire.visible = this.fireOut.visible = a > 0 && id === 4;
    this.fire.scale.set(6 + 52 * a, (6 + 52 * a) * 0.9, 6 + 52 * a);
    this.fireOut.scale.set(9 + 70 * a, (9 + 70 * a) * 0.95, 9 + 70 * a);
    const ra = id === 4 && t >= HIT ? (t - HIT) / 1.8 : -1;
    this.ring.visible = ra > 0 && ra < 1; { const rs2 = 5 + 160 * Math.max(0, ra); this.ring.scale.set(rs2, rs2, 6); } (this.ring.material as THREE.MeshBasicMaterial).opacity = 1 - Math.max(0, ra);
    // trees: blown over by the shockwave and burnt black; the ground scorches
    const after = id === 5 || (id === 4 && t >= HIT), q4 = new THREE.Quaternion();
    for (const tr of this.trees) {
      const u = id === 5 ? 1 : after ? Math.max(0, Math.min(1, (t - tr.at) / 0.35)) : 0;
      const fall = (1 - (1 - u) ** 3) * (Math.PI / 2 - 0.1 - 0.25 * tr.seed);
      tr.g.quaternion.copy(q4.setFromAxisAngle(tr.axis, fall));
      const burn = id === 5 ? 1 : after ? Math.max(0, Math.min(1, (t - tr.at + 0.15) / 0.3)) : 0;
      tr.trunk.color.set("#8a5a3a").lerp(new THREE.Color("#1e1a1c"), burn);
      tr.leaf.color.set("#4f9a4a").lerp(new THREE.Color(burn < 0.6 ? "#ff6a1e" : "#241e20"), burn);
    }
    const scorch = id === 5 ? 1 : id === 4 && t >= HIT ? Math.max(0, Math.min(1, (t - HIT - 0.6) / 1.2)) : 0;
    (this.land.material as THREE.MeshLambertMaterial).color.set("#c9b27a").lerp(new THREE.Color("#4a3a32"), 0.75 * scorch);
    this.sunDisc.visible = coast; (this.sunDisc.material as THREE.MeshBasicMaterial).color.set(new THREE.Color("#ffe680").lerp(new THREE.Color("#5a4a48"), dark));

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    let n = 0, w = 0;
    for (const p of st.places) {
      const a2 = p.wide ? this.actor(this.wides, w++, this.WIDE) : this.actor(this.actors, n++), s = p.scale ?? 1;
      const [cw, ch, k] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, cw, ch, k, p.draw);
      a2.mesh.visible = true;
      a2.mesh.position.set(p.x, p.y, p.z);
      a2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a2.mesh.scale.set(p.mirror ? -s : s, s, s);
    }
    for (let i = n; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = w; i < this.wides.length; i++) this.wides[i].mesh.visible = false;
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
    for (let i = 0; i < w; i++) this.wides[i].bind();
    for (let i = 0; i < m; i++) this.fxs[i].bind();
    return focus;
  }
}
