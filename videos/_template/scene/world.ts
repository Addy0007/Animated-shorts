// The set: one three.js scene built once, posed per shot + frame by update(). Start from the closest existing video's
// world.ts (interiors + light: videos/2026-12-25_santa-hotline) and reuse library environments / props / characters.
// f can be fractional (motion blur renders between frames): derive everything from t, never count frames.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { FPS, camAt } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});

export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root);
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.4);
    sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#ffffff", "#c8b48a", 1.4), sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: "#e8d9a8" }));
    ground.rotation.x = -Math.PI / 2;
    this.root.add(ground);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize();
    SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
