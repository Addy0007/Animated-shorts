// Real-countries globe texture (equirectangular, for a THREE.SphereGeometry) painted from the Natural Earth rings in
// countries.ts. First used: santa-one-night (the 31-hours-of-darkness globe).
import * as THREE from "three";
import { ctex } from "../../../engine/look/paint";
import { COUNTRIES, pastelOf } from "./map";

const EXTRA = new Set(["DEU_W", "DEU_E", "KORU", "GERX", "GERU", "POL38"]); // historical overlays, not real countries
const latOf = (my: number) => ((2 * Math.atan(Math.exp((my * Math.PI) / 180)) - Math.PI / 2) * 180) / Math.PI;

/** sphere texture: ocean, pastel (or one-colour) countries, white polar caps. SphereGeometry u=0 is lon -180 at -x... we
 *  paint lon -180..180 left to right; rotate the mesh by -PI/2 about y to put lon 0 facing +z. */
export const globeTexture = (key = "globe", land: string | null = null, ocean = "#3f8fdc", w = 2048) =>
  ctex(key, w, w / 2, (g) => {
    const h = w / 2;
    g.fillStyle = ocean; g.fillRect(0, 0, w, h);
    g.lineJoin = "round"; g.strokeStyle = "rgba(40,50,60,0.45)"; g.lineWidth = w / 1400;
    for (const [k, rings] of Object.entries(COUNTRIES)) {
      if (EXTRA.has(k)) continue;
      g.fillStyle = land ?? pastelOf(k);
      g.beginPath();
      for (const r of rings) {
        for (let i = 0; i < r.length; i += 2) {
          const x = ((r[i] + 180) / 360) * w, y = ((90 - latOf(r[i + 1])) / 180) * h;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.closePath();
      }
      g.fill(); g.stroke();
    }
    g.fillStyle = "#f2f6fb"; g.fillRect(0, h * 0.94, w, h * 0.06); g.fillRect(0, 0, w, h * 0.025);
  });

/** a globe mesh of radius r with the real map; lon 0 faces +z */
export const globe = (r: number, tex: THREE.Texture = globeTexture()) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), new THREE.MeshLambertMaterial({ map: tex }));
  m.rotation.y = -Math.PI / 2;
  const g = new THREE.Group(); g.add(m);
  return g;
};
