// Toy 3D tech props built from primitives: a 1940s-50s jet, a room-sized valve computer, a Moon rocket, the Moon,
// an old valve radio and a smartphone (as tiny 3D objects). Each returns a THREE.Group with its base at y = 0. First used: no-ww2.
import * as THREE from "three";
import { twoTone } from "../../../engine/look/shade";
import { ctex } from "../../../engine/look/paint";

const M = new Map<string, THREE.MeshLambertMaterial>();
const mat = (c: string) => { let m = M.get(c); if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: c })); M.set(c, m); } return m; };
const mesh = (geo: THREE.BufferGeometry, c: string, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };

/** straight-wing jet, nose toward +x, length ~ 10 m */
export const jet = (body = "#c9ced8", trim = "#d8473f") => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.75, 0.6, 8, 16).rotateZ(Math.PI / 2), body, 0, 0, 0));
  g.add(mesh(new THREE.ConeGeometry(0.75, 2, 16).rotateZ(-Math.PI / 2), trim, 5, 0, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.6, 16).rotateZ(Math.PI / 2), "#2e2a2c", -4.2, 0, 0));
  g.add(mesh(new THREE.SphereGeometry(0.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.6, 0.7, 0.8), "#8fd0f5", 2.6, 0.5, 0));
  const wing = new THREE.BoxGeometry(2.2, 0.18, 9); g.add(mesh(wing, body, 0.4, -0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.14, 3.6), body, -3.6, 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(1.4, 2.0, 0.14), trim, -3.6, 1.0, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), trim, 0.9, -0.1, s * 4.3));
  g.position.y = 0;
  return g;
};

/** row of valve-computer cabinets (front faces +z), width ~ 8 m, with blinking-light panels (setBlink t) */
export const computer = () => {
  const g = new THREE.Group();
  const panel = ctex("eniacPanel", 256, 512, (c, r) => {
    c.fillStyle = "#3e4552"; c.fillRect(0, 0, 256, 512);
    for (let y = 30; y < 480; y += 34) for (let x = 24; x < 240; x += 30) { c.fillStyle = r() < 0.35 ? "#ffd84a" : r() < 0.5 ? "#ff6b5a" : "#1f232b"; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    c.strokeStyle = "#20242c"; c.lineWidth = 6; c.strokeRect(6, 6, 244, 500);
  });
  const face = twoTone(new THREE.MeshLambertMaterial({ map: panel }));
  for (let i = 0; i < 5; i++) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.2, 1.0), [mat("#59606e"), mat("#59606e"), mat("#6a7280"), mat("#59606e"), face, mat("#59606e")]);
    cab.position.set(-3.2 + i * 1.6, 1.6, 0); cab.castShadow = true; g.add(cab);
  }
  // tape drive with two reels
  const td = mesh(new THREE.BoxGeometry(1.4, 2.4, 0.9), "#c9ced8", 5.0, 1.2, 0.1); g.add(td);
  for (const y of [1.75, 0.95]) g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24).rotateX(Math.PI / 2), "#2e2a2c", 5.0, y, 0.6));
  return g;
};

/** three-stage Moon rocket, height ~ 14 m, nose up */
export const rocket = () => {
  const g = new THREE.Group();
  const w = "#f4f2ec", k = "#2e2a2c";
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 5, 24), w, 0, 2.5 + 0.6, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.5, 24), k, 0, 4.2, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.8, 1.0, 0.6, 24), w, 0, 5.9, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 3.2, 24), w, 0, 7.8, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.35, 24), k, 0, 8.6, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.8, 1.6, 24), w, 0, 10.2, 0));
  g.add(mesh(new THREE.ConeGeometry(0.55, 1.8, 24), "#d8473f", 0, 11.9, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), k, 0, 13.4, 0));
  for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(0.12, 1.6, 1.0), "#d8473f", 0, 1.2, 0); f.position.set(Math.cos(i * Math.PI / 2) * 1.1, 1.2, Math.sin(i * Math.PI / 2) * 1.1); f.rotation.y = -i * Math.PI / 2 + Math.PI / 2; g.add(f); }
  g.add(mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.6, 16), "#59606e", 0, 0.3, 0));
  return g;
};

/** the Moon: cratered grey sphere of radius r */
export const moon = (r: number) => {
  const tx = ctex("moonTex", 512, 256, (g, rr) => { g.fillStyle = "#c9c9d2"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 70; i++) { const x = rr() * 512, y = rr() * 256, d = 4 + rr() * 22; g.fillStyle = "rgba(120,120,135,0.55)"; g.beginPath(); g.arc(x, y, d, 0, 7); g.fill(); g.fillStyle = "rgba(225,225,235,0.5)"; g.beginPath(); g.arc(x - d * 0.2, y - d * 0.2, d * 0.7, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), twoTone(new THREE.MeshLambertMaterial({ map: tx })));
  const g = new THREE.Group(); g.add(m); return g;
};
