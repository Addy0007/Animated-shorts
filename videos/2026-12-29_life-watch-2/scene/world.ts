// The city where time is money (library set timecity.ts): which part shows in which shot, and its lights.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { type TimeCity, timeCity } from "../../../src/library/environments/timecity";
import { clamp01 } from "../../../src/engine/math";
import { FPS, camAt, AIR, SLAM } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
const has = (id: number, ...l: number[]) => l.includes(id);
export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private c: TimeCity;
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target); this.c = timeCity(this.root);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look), S = this.c;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    S.nursery.visible = S.door.visible = S.stall.visible = false; S.bank.visible = has(id, 10, 11, 28); S.street.visible = !S.bank.visible;
    S.poster.visible = has(id, 6, 8); S.bench.visible = has(id, 1, 2, 3, 4, 5, 7, 9, 12, 14, 15, 25); S.vault(id === 11 ? clamp01((t - SLAM + 0.3) / 0.3) ** 2 : 0);
    S.night(["night", "dusk"].includes(AIR[id].mood ?? "")); const on = (id >= 12 && id <= 18) || id === 20, w = 0.5 + 0.5 * Math.sin(t * 11); S.siren(on ? 0.25 + 0.6 * w : 0, on ? 0.85 - 0.6 * w : 0);
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
