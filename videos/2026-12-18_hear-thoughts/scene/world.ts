// The sets: bedroom (origin), bus, office, family dining room, restaurant, and a street.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, house, addVeg } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { stage } from "./cast";
import { FPS, camAt, ROOM, BUS, OFFICE, DINE, DATE, STREET } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const rnd = (() => { let s = 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const col = (c: string) => lam("c" + c, () => ({ color: c }));
type O = readonly [number, number, number];
/** box from min corner offset + size, relative to a set origin */
const bx = (b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  b.add(boxGeo(V(o[0] + x, y, o[2] + z), V(o[0] + x + w, y + h, o[2] + z + d)), col(c));
/** open-front room: floor, back wall (z = -back), two side walls, skirting */
const room = (b: Batch, o: O, w: number, back: number, front: number, h: number, wall: string, floor: string, trim: string) => {
  const [x, , z] = o;
  b.add(boxGeo(V(x - w / 2, -0.1, z - back), V(x + w / 2, 0, z + front)), col(floor));
  b.add(boxGeo(V(x - w / 2, 0, z - back - 0.2), V(x + w / 2, h, z - back)), col(wall));
  b.add(boxGeo(V(x - w / 2, 0, z - back), V(x + w / 2, 0.2, z - back + 0.05)), col(trim));
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? x + w / 2 : x - w / 2 - 0.2, 0, z - back - 0.2), V(s > 0 ? x + w / 2 + 0.2 : x - w / 2, h, z + front)), col(wall));
};
const label = (key: string, text: string, bg: string, fg: string, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
  map: ctex(key, 256, Math.round(256 * h / w), (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 ${Math.round(256 * h / w * 0.62)}px Arial Black, Arial`; g.fillText(text, 128, 128 * h / w + 4);
  }) }));

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 40, 400);

  constructor(_kit: Kit) {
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
    const b = new Batch();

    // ---- bedroom (origin): bed against the back wall, window, bedside table, rug ----
    room(b, ROOM, 8, 3, 9, 3.4, "#f1d9a8", "#c99a62", "#fff6e2");
    bx(b, ROOM, -1.45, 0.25, -3, 2.9, 0.3, 2.55, "#8a5a3a");          // bed base
    bx(b, ROOM, -1.4, 0.55, -2.95, 2.8, 0.22, 2.45, "#f6f1e6");       // mattress
    bx(b, ROOM, -1.45, 0.25, -3, 2.9, 1.5, 0.12, "#6e4b33");          // headboard
    bx(b, ROOM, -1.05, 0.77, -2.8, 0.9, 0.2, 0.55, "#ffffff");        // pillows
    bx(b, ROOM, 0.1, 0.77, -2.8, 0.9, 0.2, 0.55, "#ffffff");
    bx(b, ROOM, -1.42, 0.7, -1.55, 2.84, 0.18, 1.06, "#4a86c8");      // blanket
    bx(b, ROOM, 1.7, 0, -2.95, 0.8, 0.62, 0.7, "#8a5a3a");            // bedside table
    bx(b, ROOM, 1.95, 0.62, -2.7, 0.34, 0.26, 0.2, "#e2453c");        // alarm clock
    bx(b, ROOM, -0.8, 0.01, 0.2, 2.6, 0.03, 2.2, "#7b5ac9");          // rug
    bx(b, ROOM, 2.8, 1.25, -2.98, 1.0, 1.5, 0.06, "#ffffff");         // window frame
    bx(b, ROOM, 2.88, 1.33, -2.92, 0.84, 1.34, 0.04, "#a9dcff");      // window glass
    bx(b, ROOM, 3.27, 1.33, -2.9, 0.06, 1.34, 0.06, "#ffffff");
    bx(b, ROOM, 2.88, 1.97, -2.9, 0.84, 0.06, 0.06, "#ffffff");
    bx(b, ROOM, -3.5, 1.7, -2.95, 0.9, 0.7, 0.05, "#c9373a");         // picture on the wall
    bx(b, ROOM, -3.4, 1.8, -2.9, 0.7, 0.5, 0.03, "#f6ecd2");

    // ---- bus interior ----
    room(b, BUS, 7, 3, 9, 3.2, "#e9eef2", "#5d5f6b", "#f0b429");
    bx(b, BUS, -3.5, 0.9, -2.95, 7, 1.4, 0.05, "#a9dcff");             // window band
    for (let i = 0; i < 6; i++) bx(b, BUS, -3.4 + i * 1.18, 0.9, -2.9, 0.08, 1.4, 0.07, "#f0b429");
    bx(b, BUS, -3.5, 0, -2.9, 7, 0.55, 0.9, "#c9373a");               // bench along the wall
    bx(b, BUS, -3.5, 0.55, -2.9, 7, 0.12, 0.9, "#a6272a");
    for (const x of [-2.4, -0.8, 0.8, 2.4]) b.add(new THREE.CylinderGeometry(0.045, 0.045, 3.2, 8), col("#f0b429"), new THREE.Matrix4().makeTranslation(BUS[0] + x, 1.6, BUS[2] - 1.0));
    for (const x of [-1.6, 0, 1.6]) b.add(new THREE.CylinderGeometry(0.045, 0.045, 3.2, 8), col("#f0b429"), new THREE.Matrix4().makeTranslation(BUS[0] + x, 1.6, BUS[2] + 1.1));
    bx(b, BUS, -3.5, 3.0, -3, 7, 0.1, 4.5, "#f0b429");                 // roof bar
    for (const x of [-2.4, -0.8, 0.8, 2.4]) bx(b, BUS, x - 0.2, 2.35, -1.05, 0.4, 0.05, 0.1, "#2e2a2c");

    // ---- office: carpet, two rows of desks with monitors, a wall clock ----
    room(b, OFFICE, 9, 5, 9, 3.6, "#dfe6ea", "#7a8aa0", "#9aa7b5");
    for (const [dz, xs] of [[-0.6, [-1.7, 1.7]], [-3.0, [-1.7, 1.7]]] as [number, number[]][]) for (const x of xs) {
      bx(b, OFFICE, x - 0.95, 0, dz, 1.9, 0.78, 0.8, "#b8864f");        // desk (hides the legs)
      bx(b, OFFICE, x - 0.95, 0.78, dz, 1.9, 0.04, 0.8, "#d7a25f");
      bx(b, OFFICE, x + 0.35, 0.82, dz + 0.1, 0.62, 0.42, 0.06, "#2e2a2c"); // monitor
      bx(b, OFFICE, x + 0.38, 0.86, dz + 0.16, 0.56, 0.34, 0.02, "#7fd0ff");
      bx(b, OFFICE, x + 0.6, 0.82, dz + 0.05, 0.1, 0.12, 0.1, "#2e2a2c");
      bx(b, OFFICE, x - 0.3, 0.82, dz + 0.45, 0.5, 0.03, 0.2, "#e9e4da");  // keyboard
      bx(b, OFFICE, x - 0.45, 0.45, dz - 0.62, 0.9, 0.08, 0.7, "#3f6fb5"); // chair seat
      bx(b, OFFICE, x - 0.45, 0.45, dz - 0.7, 0.9, 0.9, 0.08, "#3f6fb5");  // chair back
    }
    bx(b, OFFICE, -4.5, 0, -4.98, 9, 1.0, 0.04, "#c9d3da");
    bx(b, OFFICE, -1.2, 1.5, -4.98, 2.4, 1.3, 0.06, "#ffffff");        // whiteboard
    bx(b, OFFICE, -1.1, 1.6, -4.92, 2.2, 1.1, 0.04, "#f7fbff");

    // ---- family dining room ----
    room(b, DINE, 8, 3, 9, 3.4, "#f0c9a0", "#a8744a", "#fff6e2");
    bx(b, DINE, -2.4, 0.72, -1.15, 4.8, 0.08, 1.3, "#d9a05b");        // table top
    for (const [x, z] of [[-2.25, -1.05], [2.1, -1.05], [-2.25, 0.05], [2.1, 0.05]]) bx(b, DINE, x, 0, z, 0.12, 0.72, 0.12, "#8a5a3a");
    bx(b, DINE, -2.4, 0.78, -1.15, 4.8, 0.01, 1.3, "#fff6e2");        // cloth strip
    for (const x of [-1.0, 1.0]) bx(b, DINE, x - 0.45, 0.4, -1.85, 0.9, 0.08, 0.7, "#8a5a3a"), bx(b, DINE, x - 0.45, 0.4, -2.15, 0.9, 0.9, 0.08, "#8a5a3a");
    bx(b, DINE, -2.2, 1.8, -2.95, 1.0, 0.8, 0.05, "#c9373a");         // picture
    bx(b, DINE, -2.1, 1.9, -2.9, 0.8, 0.6, 0.03, "#8fae5a");
    bx(b, DINE, 1.5, 1.6, -2.95, 1.5, 1.3, 0.05, "#ffffff");           // window
    bx(b, DINE, 1.58, 1.68, -2.9, 1.34, 1.14, 0.04, "#a9dcff");
    for (const x of [-1.0, 1.0]) { // plates + a dish with steam-less roast
      b.add(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 20), col("#ffffff"), new THREE.Matrix4().makeTranslation(DINE[0] + x, 0.84, DINE[2] - 0.45));
      b.add(new THREE.CylinderGeometry(0.16, 0.14, 0.05, 14), col("#c9733a"), new THREE.Matrix4().makeTranslation(DINE[0] + x, 0.88, DINE[2] - 0.45));
    }
    b.add(new THREE.CylinderGeometry(0.42, 0.36, 0.12, 24), col("#ffffff"), new THREE.Matrix4().makeTranslation(DINE[0], 0.88, DINE[2] - 0.45));
    b.add(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), col("#c9733a"), new THREE.Matrix4().makeTranslation(DINE[0], 0.92, DINE[2] - 0.45));

    // ---- restaurant: dim teal room, round table + candle, string lights, EXIT sign ----
    room(b, DATE, 8, 3, 9, 3.4, "#2f6f7a", "#6e4b33", "#1f4a52");
    b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.07, 28), col("#f6ecd2"), new THREE.Matrix4().makeTranslation(DATE[0] + 0.2, 0.76, DATE[2] - 0.4));
    b.add(new THREE.CylinderGeometry(0.1, 0.18, 0.74, 10), col("#3a2a22"), new THREE.Matrix4().makeTranslation(DATE[0] + 0.2, 0.37, DATE[2] - 0.4));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), col("#fff6e2"), new THREE.Matrix4().makeTranslation(DATE[0] + 0.2, 0.9, DATE[2] - 0.4));
    b.add(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffb703" }), new THREE.Matrix4().makeTranslation(DATE[0] + 0.2, 1.05, DATE[2] - 0.4));
    for (const x of [-0.45, 0.85]) b.add(new THREE.CylinderGeometry(0.2, 0.18, 0.04, 14), col("#ffffff"), new THREE.Matrix4().makeTranslation(DATE[0] + x, 0.81, DATE[2] - 0.3));
    bx(b, DATE, -0.25, 0.42, -1.85, 0.9, 0.08, 0.7, "#c25a7a"); bx(b, DATE, -0.25, 0.42, -2.15, 0.9, 0.9, 0.08, "#c25a7a");
    for (let i = 0; i < 14; i++) b.add(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffd84a" : "#ff8a5c" }),
      new THREE.Matrix4().makeTranslation(DATE[0] - 3.4 + i * 0.52, 3.0 - 0.32 * Math.sin((i / 13) * Math.PI), DATE[2] - 2.9));
    bx(b, DATE, 2.2, 0, -2.95, 1.3, 2.3, 0.05, "#1f4a52");            // door
    bx(b, DATE, -3.3, 1.2, -2.95, 1.6, 1.5, 0.05, "#3a2a22");         // window onto night
    bx(b, DATE, -3.2, 1.3, -2.9, 1.4, 1.3, 0.03, "#1b2a5a");
    b.build(R);

    // EXIT sign (a lit label above the door)
    const ex = label("exitsign", "EXIT", "#1faa59", "#ffffff", 1.1, 0.45);
    ex.position.set(DATE[0] + 2.85, 2.65, DATE[2] - 2.9); ex.layers.set(NOINK); R.add(ex);

    // ---- street: road, sidewalks, houses and trees along both sides ----
    const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), col("#9bc96a")); g.rotation.x = -Math.PI / 2; g.position.set(STREET[0], -0.02, STREET[2]); g.receiveShadow = true; R.add(g);
    const sb = new Batch();
    bx(sb, STREET, -5, 0, -80, 10, 0.02, 100, "#5d5f6b");              // road
    bx(sb, STREET, -5.6, 0, -80, 0.6, 0.12, 100, "#d9d4c8"); bx(sb, STREET, 5, 0, -80, 0.6, 0.12, 100, "#d9d4c8");
    for (let z = -70; z < 12; z += 5) bx(sb, STREET, -0.1, 0.03, z, 0.2, 0.01, 2.4, "#f6ecd2");
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) house(sb, STREET[0] + s * 11, STREET[2] + 6 - i * 9, s < 0 ? Math.PI / 2 : -Math.PI / 2, 8, 7, 6 + (i % 3), i + (s > 0 ? 3 : 0));
    for (let i = 0; i < 16; i++) for (const s of [-1, 1]) addVeg(sb, i % 2 ? "round" : "fat", STREET[0] + s * 7.4, 0, STREET[2] + 8 - i * 5.5, 5 + (i % 3), i * 3 + (s > 0 ? 1 : 0));
    sb.build(R);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const outdoor = id === 2 || id === 9 || id === 10, restaurant = id === 7;
    cam.layers.enable(NOINK);
    const sunDir = outdoor ? V(0.55, 0.75, 0.45).normalize() : V(-0.4, 0.7, 0.6).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = outdoor ? L.hemiI : restaurant ? 0.6 : 0.95;
    this.sun.color.set(L.sunCol); this.sun.intensity = restaurant ? L.sunI * 0.5 : L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 160);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(outdoor ? "#cfe6ff" : "#e6dcc8", this.skyMat.uniforms.c0.value);
    untone(outdoor ? "#5f9fe0" : "#cdbfa4", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    scene.fog = outdoor ? this.fog : null; scene.background = null;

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
