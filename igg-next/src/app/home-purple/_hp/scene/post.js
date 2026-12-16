import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/*
 * Lens effects for the cinematic hero.
 *
 * DepthOfFieldPass: gather bokeh in three passes.
 *  0. Prefilter (half resolution): packs the scene colour (linear HDR) and the view distance from
 *     the depth texture into one half-float texture, so each blur sample is a single small fetch.
 *  1. Blur (half resolution): computes a circle of confusion per pixel from a thin-lens model and
 *     averages a Vogel-spiral disk of samples. Samples behind a pixel cannot spread further than that pixel's
 *     own blur, so a sharp subject never smears onto a blurred background. Bright samples are
 *     weighted up so highlights turn into bokeh discs instead of greying out.
 *  2. Composite (full resolution): in-focus pixels keep the full-resolution image; blurred pixels
 *     take the upsampled blur. Blurred areas don't need full resolution, so this costs about a
 *     quarter of a full-resolution gather.
 *
 * Radii are in full-resolution device pixels: the World scales them with the drawing-buffer height.
 */

const DOF_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const DOF_COMMON = /* glsl */ `
#include <packing>
uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform vec2 uResolution;
uniform float uNear, uFar, uFocus, uAperture, uMaxBlur;
varying vec2 vUv;

// drop non-finite pixels (NaN != NaN) so one bad shading sample can't bloom into a blob
vec3 finite(vec3 c) { return (c.r == c.r && c.g == c.g && c.b == c.b) ? min(c, vec3(64.0)) : vec3(0.0); }
float sceneDist(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
float coc(float z) { return min(uAperture * abs(z - uFocus) / max(z, 0.001), uMaxBlur); }
`;

const DOF_PREFILTER = /* glsl */ `
${DOF_COMMON}
void main() {
  gl_FragColor = vec4(finite(texture2D(tDiffuse, vUv).rgb), sceneDist(vUv));
}`;

const DOF_BLUR = /* glsl */ `
${DOF_COMMON}
uniform sampler2D tPacked;
const float GOLDEN = 2.39996323;

void main() {
  vec4 c = texture2D(tPacked, vUv);
  vec3 base = c.rgb;
  float z0 = c.a;
  float c0 = coc(z0);
  if (c0 < 0.6) { gl_FragColor = vec4(base, 1.0); return; }

  // per-pixel spiral rotation (interleaved gradient noise) hides the fixed sample pattern
  float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  vec3 acc = base;
  float wsum = 1.0;
  for (int i = 0; i < TAPS; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / float(TAPS)) * c0;
    float th = fi * GOLDEN + rot;
    vec2 uv = vUv + vec2(cos(th), sin(th)) * r / uResolution;
    vec4 s = textureLod(tPacked, uv, 0.0); // explicit LOD: no gradients inside the loop
    vec3 sc = s.rgb;
    float zs = s.a;
    float cs = coc(zs);
    if (zs > z0) cs = min(cs, c0);
    float w = smoothstep(r - 1.0, r + 0.5, cs);
    w *= 1.0 + 2.5 * max(0.0, dot(sc, vec3(0.2126, 0.7152, 0.0722)) - 0.8);
    acc += sc * w;
    wsum += w;
  }
  gl_FragColor = vec4(acc / wsum, 1.0);
}`;

const DOF_COMPOSITE = /* glsl */ `
${DOF_COMMON}
uniform sampler2D tBlur;

void main() {
  vec4 sharp = texture2D(tDiffuse, vUv);
  sharp.rgb = finite(sharp.rgb);
  float c0 = coc(sceneDist(vUv));
  vec3 blurred = texture2D(tBlur, vUv).rgb;
  gl_FragColor = vec4(mix(sharp.rgb, blurred, smoothstep(0.6, 2.2, c0)), sharp.a);
}`;

const dofUniforms = (camera) => ({
  tDiffuse: { value: null },
  tDepth: { value: null },
  uResolution: { value: new THREE.Vector2(1, 1) },
  uNear: { value: camera.near },
  uFar: { value: camera.far },
  uFocus: { value: 1 },
  uAperture: { value: 0 },
  uMaxBlur: { value: 0 },
});

export class DepthOfFieldPass extends Pass {
  constructor(camera, { taps = 24 } = {}) {
    super();
    this.camera = camera;
    this.taps = taps;
    // both materials share one uniform set (the composite adds tBlur)
    const uniforms = dofUniforms(camera);
    this.uniforms = uniforms;
    const base = { vertexShader: DOF_VERT, depthTest: false, depthWrite: false };
    const half = { type: THREE.HalfFloatType, depthBuffer: false };
    this.packTarget = new THREE.WebGLRenderTarget(1, 1, half);
    this.prefilterMaterial = new THREE.ShaderMaterial({
      ...base, name: 'IGGDofPrefilter', uniforms, fragmentShader: DOF_PREFILTER,
    });
    this.blurMaterial = new THREE.ShaderMaterial({
      ...base, name: 'IGGDofBlur', defines: { TAPS: taps },
      uniforms: { ...uniforms, tPacked: { value: this.packTarget.texture } }, fragmentShader: DOF_BLUR,
    });
    this.compositeMaterial = new THREE.ShaderMaterial({
      ...base, name: 'IGGDofComposite', uniforms: { ...uniforms, tBlur: { value: null } }, fragmentShader: DOF_COMPOSITE,
    });
    this.blurTarget = new THREE.WebGLRenderTarget(1, 1, half);
    this.blurTarget.texture.name = 'IGGDofBlur';
    this.compositeMaterial.uniforms.tBlur.value = this.blurTarget.texture;
    this.prefilterQuad = new FullScreenQuad(this.prefilterMaterial);
    this.blurQuad = new FullScreenQuad(this.blurMaterial);
    this.compositeQuad = new FullScreenQuad(this.compositeMaterial);
  }

  setTaps(n) {
    if (n === this.taps) return;
    this.taps = n;
    this.blurMaterial.defines.TAPS = n;
    this.blurMaterial.needsUpdate = true;
  }

  setSize(width, height) {
    this.uniforms.uResolution.value.set(width, height);
    const w = Math.max(1, Math.ceil(width / 2)), h = Math.max(1, Math.ceil(height / 2));
    this.packTarget.setSize(w, h);
    this.blurTarget.setSize(w, h);
  }

  render(renderer, writeBuffer, readBuffer) {
    const u = this.uniforms;
    u.tDiffuse.value = readBuffer.texture;
    u.tDepth.value = readBuffer.depthTexture;
    u.uNear.value = this.camera.near;
    u.uFar.value = this.camera.far;
    renderer.setRenderTarget(this.packTarget);
    this.prefilterQuad.render(renderer);
    renderer.setRenderTarget(this.blurTarget);
    this.blurQuad.render(renderer);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    if (this.clear) renderer.clear();
    this.compositeQuad.render(renderer);
  }

  dispose() {
    this.prefilterMaterial.dispose();
    this.blurMaterial.dispose();
    this.compositeMaterial.dispose();
    this.packTarget.dispose();
    this.blurTarget.dispose();
    this.prefilterQuad.dispose();
    this.blurQuad.dispose();
    this.compositeQuad.dispose();
  }
}

/* Final pass: radial chromatic aberration (lens fringing towards the corners), vignette, grain. */
export const LensGrain = {
  name: 'IGGLensGrain',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uAmount: { value: 0.045 },
    uVignette: { value: 0.85 },
    uCA: { value: 0.004 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uAmount, uVignette, uCA; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      vec2 off = d * dot(d, d) * uCA;
      vec4 c = texture2D(tDiffuse, vUv);
      c.r = texture2D(tDiffuse, vUv - off).r;
      c.b = texture2D(tDiffuse, vUv + off).b;
      float v = smoothstep(0.95, 0.25, length(d * vec2(1.1, 1.0)));
      c.rgb *= mix(1.0, v, uVignette);
      float n = rand(vUv * 1000.0 + fract(uTime) * 100.0) - 0.5;
      c.rgb += n * uAmount;
      gl_FragColor = c;
    }
  `,
};
