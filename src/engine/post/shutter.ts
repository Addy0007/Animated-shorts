// Real motion blur: the frame is rendered several times at moments inside the shutter and averaged in linear light. It is the
// last pass; `index` / `count` are set by the Renderer before each sub-render, only the last one reaches the screen.
import * as THREE from "three";
import { Pass } from "postprocessing";

const quadVert = "varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }";
export class ShutterPass extends Pass {
  index = 0; count = 1;
  private sum = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  private add = new THREE.ShaderMaterial({ uniforms: { map: { value: null }, k: { value: 1 } }, vertexShader: quadVert, fragmentShader: "uniform sampler2D map; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * k, k); }",
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  private out = new THREE.ShaderMaterial({ uniforms: { map: { value: null } }, vertexShader: quadVert, fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);\n#include <colorspace_fragment>\n}", depthTest: false, depthWrite: false, toneMapped: false });
  constructor() { super("ShutterPass"); this.fullscreenMaterial = this.out; }
  override setSize(w: number, h: number) { this.sum.setSize(w, h); }
  override render(r: THREE.WebGLRenderer, input: THREE.WebGLRenderTarget | null, output: THREE.WebGLRenderTarget | null) {
    if (!input) return;
    let src = input.texture;
    if (this.count > 1) {
      if (this.index === 0) { const c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setRenderTarget(this.sum); r.setClearColor(0, 0); r.clear(true, false, false); r.setClearColor(c, a); }
      this.add.uniforms.map.value = src; this.add.uniforms.k.value = 1 / this.count;
      this.fullscreenMaterial = this.add; r.setRenderTarget(this.sum); r.render(this.scene, this.camera);
      if (this.index < this.count - 1) return;
      src = this.sum.texture;
    }
    this.out.uniforms.map.value = src; this.fullscreenMaterial = this.out;
    r.setRenderTarget(this.renderToScreen ? null : output); r.render(this.scene, this.camera);
  }
  override dispose() { this.sum.dispose(); this.add.dispose(); this.out.dispose(); super.dispose(); }
}
