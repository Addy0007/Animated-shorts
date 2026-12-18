// The set: one three.js scene built once, posed per shot + frame by update(). Start from the closest existing video's
// world.ts (e.g. videos/2026-12-14_emu-war/scene/world.ts) and reuse library environments / props / characters.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { camAt } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

export class World {
  root = new THREE.Group();
  constructor(_kit: Kit) {
    this.root.add(new THREE.HemisphereLight("#ffffff", "#c8b48a", 2));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: "#e8d9a8" }));
    ground.rotation.x = -Math.PI / 2;
    this.root.add(ground);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.updateProjectionMatrix();
    return new THREE.Vector3(...c.look);
  }
}
