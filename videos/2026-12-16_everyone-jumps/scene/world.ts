// The sets: crowd plaza (origin), Los Angeles from the air, Earth in space, a cruise ship at sea, the bus stop.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, house, prop } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { stage } from "./cast";
import { FPS, camAt, SPACE, SEA, LA, BUS } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const earthTex = () => ctex("globe", 1024, 512, (g) => {
  g.fillStyle = "#2f7fd0"; g.fillRect(0, 0, 1024, 512);
  const blob = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI * 2, k = r * (0.7 + 0.5 * Math.abs(Math.sin(i * 2.7 + x))); g.lineTo(x + Math.cos(a) * k * 1.3, y + Math.sin(a) * k * 0.85); }
    g.fill();
  };
  for (const [x, y, r] of [[150, 160, 85], [240, 320, 62], [480, 140, 55], [520, 280, 82], [700, 150, 110], [860, 350, 55], [380, 90, 30], [960, 200, 40]]) { blob(x, y, r + 7, "#7ccbe0"); blob(x, y, r, "#63ad4f"); blob(x + 12, y - 8, r * 0.45, "#c9b86a"); }
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 30, 400);
  private stars: THREE.Points;
  private earth = new THREE.Group(); private face = new THREE.Group(); private atom = new THREE.Group(); private ghost: THREE.Mesh;
  private ship = new THREE.Group();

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

    const ground = (x: number, z: number, c: string, size = 1600) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), col(c));
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); m.receiveShadow = true; R.add(m);
    };
    // ---- plaza + bus stop ----
    ground(0, 0, "#d9c29a"); ground(0, 5000, "#d9c29a");
    const b = new Batch();
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) house(b, s * 14, -i * 9 + 2, s < 0 ? Math.PI / 2 : -Math.PI / 2, 8, 7, 6 + (i % 3), i + (s > 0 ? 3 : 0));
    for (let i = 0; i < 7; i++) house(b, (i - 3) * 9.5, -34, 0, 9, 8, 7 + (i % 2) * 2, i + 1);
    for (let i = 0; i < 26; i++) prop(b, kit, i % 2 ? "tree_oak" : "tree_fat", (rnd() < 0.5 ? -1 : 1) * (20 + rnd() * 30), 0, -rnd() * 60, 6 + rnd() * 4, rnd() * 6);
    for (let i = 0; i < 40; i++) prop(b, kit, i % 2 ? "tree_oak" : "tree_fat", (rnd() - 0.5) * 120, 0, -46 - rnd() * 40, 7 + rnd() * 5, rnd() * 6);
    // bus stop: road, the one bus, a sign
    const [bx, , bz] = BUS;
    b.add(boxGeo(V(-200, 0, bz - 7.4), V(200, 0.04, bz - 1.8)), col("#5d5f6b"));
    for (let x = -60; x < 60; x += 4) b.add(boxGeo(V(x, 0.05, bz - 4.7), V(x + 2, 0.06, bz - 4.5)), col("#f6ecd2"));
    b.add(boxGeo(V(bx - 2.4, 0.55, bz - 4.4), V(bx + 2.8, 2.7, bz - 2.4)), col("#f0b429"));
    b.add(boxGeo(V(bx - 2.5, 2.7, bz - 4.45), V(bx + 2.9, 2.85, bz - 2.35)), col("#f6ecd2"));
    for (let i = 0; i < 5; i++) b.add(boxGeo(V(bx - 2.1 + i * 0.98, 1.6, bz - 2.4), V(bx - 1.4 + i * 0.98, 2.4, bz - 2.34)), col("#7fb6d9"));
    for (const dx of [-1.6, 1.9]) b.add(new THREE.CylinderGeometry(0.52, 0.52, 2.25, 20).rotateX(Math.PI / 2), col("#2e2a2c"), new THREE.Matrix4().makeTranslation(bx + dx, 0.52, bz - 3.4));
    b.add(boxGeo(V(bx - 3.3, 0, bz - 2.1), V(bx - 3.2, 3.4, bz - 2.0)), col("#6e4b33"));
    b.add(boxGeo(V(bx - 3.75, 3.0, bz - 2.1), V(bx - 2.75, 3.7, bz - 2.0)), col("#3f6fb5"));
    for (let i = 0; i < 16; i++) house(b, -62 + i * 8.5, bz - 30, 0, 8, 7, 6 + (i % 3) * 1.4, i);
    b.build(R);

    // ---- Los Angeles: blocks, a crowd as dots, palms, hills, "L.A." ----
    ground(LA[0], LA[2], "#cdb893");
    const lb = new Batch(), Z = LA[2];
    for (let gx = -8; gx <= 8; gx++) for (let gz = -9; gz <= 3; gz++) {
      if (rnd() < 0.18) continue;
      const x = gx * 13, z = Z + gz * 13, h = 3 + rnd() * rnd() * (Math.abs(gx) < 3 && gz < -5 ? 26 : 8);
      lb.add(boxGeo(V(x - 3.6, 0, z - 3.6), V(x + 3.6, h, z + 3.6)), col(["#ecdab2", "#d8a95f", "#c47a5c", "#e3d2b8", "#8fa8c8"][Math.floor(rnd() * 5)]));
      lb.add(boxGeo(V(x - 3.8, h, z - 3.8), V(x + 3.8, h + 0.4, z + 3.8)), col("#8f97a8"));
    }
    for (let i = 0; i < 90; i++) { // palms
      const x = (Math.floor(rnd() * 17) - 8) * 13 + 6.2, z = Z + rnd() * 110 - 80, h = 7 + rnd() * 4;
      lb.add(new THREE.CylinderGeometry(0.22, 0.36, h, 7), col("#8a5a3a"), new THREE.Matrix4().makeTranslation(x, h / 2, z));
      for (let k = 0; k < 6; k++) lb.add(new THREE.ConeGeometry(0.55, 3.4, 4).rotateZ(-Math.PI / 2 - 0.35).translate(1.5, -0.3, 0), col("#4f9a4a"),
        new THREE.Matrix4().makeRotationY((k / 6) * Math.PI * 2).setPosition(x, h, z));
    }
    for (const [x, sx, sy] of [[-110, 90, 34], [20, 130, 46], [150, 80, 30]]) lb.add(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), col("#8fae5a"),
      new THREE.Matrix4().compose(V(x, -1, Z - 185), new THREE.Quaternion(), V(sx, sy, 45)));
    lb.build(R);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(52, 24), new THREE.MeshBasicMaterial({ transparent: true, map: ctex("lasign", 512, 236, (g) => {
      g.clearRect(0, 0, 512, 236); g.font = "900 170px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 20; g.strokeStyle = "#241726"; g.strokeText("L.A.", 256, 122); g.fillStyle = "#ffffff"; g.fillText("L.A.", 256, 122);
    }) }));
    sign.position.set(8, 28, Z - 130); sign.layers.set(NOINK); R.add(sign);
    const N = 14000, dots = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.34, 0.7, 2, 6), new THREE.MeshLambertMaterial(), N);
    const M = new THREE.Matrix4(), C = new THREE.Color(), cs = ["#3f6fb5", "#d8473f", "#5d7a3a", "#f08a2c", "#7b5ac9", "#f6ecd2", "#2f5f6a"];
    for (let i = 0; i < N; i++) { // streets between the blocks
      const along = rnd() < 0.5, lane = (Math.floor(rnd() * 17) - 8) * 13 + 6.5 + (rnd() - 0.5) * 4.4, run = (rnd() - 0.5) * 210;
      const x = along ? lane : run, z = Z + (along ? rnd() * 165 - 120 : Math.max(-120, Math.min(45, lane * 1.1 - 35)));
      dots.setMatrixAt(i, M.makeTranslation(x, 0.7, z)); dots.setColorAt(i, C.set(cs[i % cs.length]));
    }
    dots.frustumCulled = false; dots.layers.set(NOINK); R.add(dots);

    // ---- space: Earth (with a face for "fine"), atom, outline of where it started, stars ----
    this.earth.add(new THREE.Mesh(new THREE.SphereGeometry(8, 64, 48), new THREE.MeshLambertMaterial({ map: earthTex() })));
    const ink = new THREE.MeshBasicMaterial({ color: "#241726" }), white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), white); e.position.set(s * 2.2, 1.4, 7.6); e.scale.z = 0.4; this.face.add(e);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), ink); p.position.set(s * 2.1, 1.3, 8.1); p.scale.z = 0.4; this.face.add(p);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.3, 10, 40, Math.PI), ink); smile.rotation.z = Math.PI; smile.position.set(0, -1.2, 8.1); this.face.add(smile);
    this.earth.add(this.face);
    const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), new THREE.MeshBasicMaterial({ color: "#ff6a5a" })); this.atom.add(nucleus);
    for (let k = 0; k < 3; k++) {
      const ring = new THREE.Group(), tor = new THREE.Mesh(new THREE.TorusGeometry(3, 0.09, 8, 60), white);
      const el = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffd84a" })); el.name = "e";
      ring.add(tor, el); ring.rotation.set(1.15, 0, (k * Math.PI) / 3); this.atom.add(ring);
    }
    this.ghost = new THREE.Mesh(new THREE.TorusGeometry(8.15, 0.07, 8, 120), white);
    this.ghost.position.set(SPACE[0], 0, 0);
    const sp = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500; i++) { sp[i * 3] = SPACE[0] + (rnd() - 0.5) * 500; sp[i * 3 + 1] = (rnd() - 0.5) * 500; sp[i * 3 + 2] = -60 - rnd() * 200; }
    this.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: "#ffffff", size: 1.1, fog: false }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false;
    R.add(this.earth, this.atom, this.ghost, this.stars);

    // ---- sea + cruise ship ----
    ground(SEA[0], 0, "#2a94b8");
    const hull = new THREE.Shape([[-17, 3.6], [-13, 0], [13, 0], [19, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)));
    const part = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(g, col(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; this.ship.add(m); };
    part(new THREE.ExtrudeGeometry(hull, { depth: 8, bevelEnabled: false }), "#f4f1ea", 0, 0, -4);
    part(new THREE.BoxGeometry(31, 0.7, 8.2), "#c9373a", 0, 0.5, 0);
    part(new THREE.BoxGeometry(24, 2.1, 6.4), "#f4f1ea", -1, 4.65, 0);
    part(new THREE.BoxGeometry(17, 1.9, 5.4), "#f4f1ea", -2, 6.65, 0);
    for (let i = 0; i < 19; i++) part(new THREE.BoxGeometry(0.7, 0.8, 0.1), "#3f6fb5", -11.5 + i * 1.2, 4.8, 3.22);
    for (let i = 0; i < 13; i++) part(new THREE.BoxGeometry(0.7, 0.7, 0.1), "#3f6fb5", -9 + i * 1.2, 6.7, 2.72);
    for (const x of [-6, 0]) { part(new THREE.CylinderGeometry(1, 1.15, 3, 20), "#f08a2c", x, 9, 0); part(new THREE.CylinderGeometry(1.08, 1.08, 0.6, 20), "#241726", x, 10.7, 0); }
    this.ship.position.set(SEA[0], 0, 0); R.add(this.ship);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), inSpace = id === 5 || id === 8 || id === 9;
    cam.layers.enable(NOINK);
    const sunDir = inSpace ? V(-0.5, 0.45, 0.75).normalize() : V(0.55, 0.75, 0.45).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(inSpace ? "#33406b" : L.ground); this.hemi.intensity = inSpace ? 0.5 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 160);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(inSpace ? "#24235c" : "#b8d0ec", this.skyMat.uniforms.c0.value);
    untone(inSpace ? "#0b0b26" : "#4f8cdb", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = id === 3 ? 180 : 30; this.fog.far = id === 3 ? 700 : 400;
    scene.fog = inSpace ? null : this.fog; scene.background = null;
    this.stars.visible = inSpace;

    // ---- Earth: nudged by the jump (hugely exaggerated), back again on landing ----
    const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
    const nudge = id === 5 ? ease((t - 19.45) / 0.7) : id === 8 ? 1 - ease((t - 28.8) / 1.2) : 0;
    this.earth.position.set(SPACE[0], -1.3 * nudge + (id === 9 ? 0.3 * Math.sin((t - 31) * 3) : 0), 0);
    this.earth.rotation.y = id === 9 ? 0 : -0.6 + t * 0.09;
    this.face.visible = id === 9;
    (this.earth.children[0] as THREE.Mesh).rotation.y = id === 9 ? -1.2 : 0;
    this.ghost.visible = id === 5 || id === 8;
    const a = id === 5 ? ease((t - 20.9) / 0.4) : 0;
    this.atom.visible = a > 0;
    this.atom.position.set(SPACE[0] + 4.2, 8.6, 9); this.atom.scale.setScalar(Math.max(0.01, a));
    this.atom.children.forEach((r, k) => {
      const e = r.getObjectByName("e");
      if (e) { const an = t * (4 + k) + k * 2; e.position.set(3 * Math.cos(an), 3 * Math.sin(an), 0); }
    });
    this.ship.position.y = 0.25 * Math.sin(t * 1.6) - (id === 6 ? 0.25 * Math.max(0, Math.sin((t - 23.6) * 11)) * 0.3 : 0);
    this.ship.rotation.z = 0.012 * Math.sin(t * 1.3);

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1;
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, k, p.draw);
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
    return focus;
  }
}
