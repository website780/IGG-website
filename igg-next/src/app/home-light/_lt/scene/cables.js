import * as THREE from 'three';
import { screenColor, STORY_EXPOSURE } from './light.js';

// /home-light: data pulses are dark steel-blue dashes drawn over the cable, not added light
const INK_PULSE = screenColor('#2f6a99', STORY_EXPOSURE);

const pulseVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const pulseFrag = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uGrow;
  uniform float uLength;
  uniform float uSpacing;
  uniform float uSpeed;
  uniform float uBase;
  uniform vec3 uColor;
  uniform float uNormal;
  varying vec2 vUv;
  void main() {
    if (vUv.x > uGrow) discard;
    float x = vUv.x * uLength / uSpacing - uTime * uSpeed / uSpacing;
    float f = fract(x);
    // a rounded glow with no hard edge: anything sharper than the distance a pulse travels in one
    // frame steps visibly at low frame rates and reads as flicker
    float s = sin(3.14159265 * f);
    float head = s * s * s * s;
    float fadeEnds = smoothstep(0.0, 0.03, vUv.x) * (1.0 - smoothstep(0.97, 1.0, vUv.x));
    float a = (head + uBase) * uIntensity * fadeEnds;
    // additive light on a dark cable; on the light ground (beams) an ink stroke with normal blending
    gl_FragColor = uNormal > 0.5 ? vec4(uColor, clamp(a, 0.0, 1.0)) : vec4(uColor * a, a);
  }
`;

export function pulseMaterial(color, { speed = 1.2, spacing = 0.9, base = 0.0, normal = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uGrow: { value: 1 },
      uLength: { value: 1 },
      uSpacing: { value: spacing },
      uSpeed: { value: speed },
      uBase: { value: base },
      uColor: { value: new THREE.Color(color) },
      uNormal: { value: normal ? 1 : 0 },
    },
    vertexShader: pulseVert,
    fragmentShader: pulseFrag,
    transparent: true,
    depthWrite: false,
    blending: normal ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}

// A physical cable that "grows" along its route, led by a connector head,
// with an additive data-pulse sleeve that switches on when the system runs.
export class Cable {
  constructor(points, { material, radius = 0.011, segments = 260, pulse = '#a8cfef', head = true, tension = 0.5, beam = false, spacing, speed } = {}) {
    this.curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', tension);
    this.length = this.curve.getLength();
    this.segments = segments;
    this.radial = beam ? 6 : 10;
    this.group = new THREE.Group();

    if (!beam) {
      this.geo = new THREE.TubeGeometry(this.curve, segments, radius, this.radial, false);
      this.mesh = new THREE.Mesh(this.geo, material);
      this.mesh.castShadow = true;
      this.mesh.receiveShadow = true;
      this.mesh.userData.noBlueprint = true;
      this.geo.setDrawRange(0, 0);
      this.group.add(this.mesh);
    }

    const glowGeo = new THREE.TubeGeometry(this.curve, segments, beam ? radius : radius * 1.6, this.radial, false);
    // /home-light: beams cross the pale studio, so they are drawn as ink (a steady line with darker pulses)
    this.glowMat = pulseMaterial(beam ? pulse : INK_PULSE, { spacing: spacing ?? 0.9, speed: speed ?? (beam ? 0.9 : 0.75), base: beam ? 0.32 : 0.0, normal: true });
    this.glowMat.uniforms.uLength.value = this.length;
    this.glow = new THREE.Mesh(glowGeo, this.glowMat);
    this.glow.userData.noBlueprint = true;
    this.glow.renderOrder = 2;
    this.glow.frustumCulled = false;
    this.group.add(this.glow);

    if (head && !beam) {
      const hg = new THREE.Group();
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.25, radius * 1.1, 0.035, 12), material);
      boot.position.y = -0.012;
      const plug = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.7, 0.022, radius * 1.3), new THREE.MeshStandardMaterial({ color: '#c9ccd3', metalness: 0.9, roughness: 0.3 }));
      plug.position.y = 0.014;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.9, 12, 8), new THREE.MeshBasicMaterial({ color: INK_PULSE.clone() }));
      tip.position.y = 0.028;
      hg.add(boot, plug, tip);
      hg.traverse((o) => { o.userData.noBlueprint = true; if (o.isMesh) o.castShadow = true; });
      this.head = hg;
      this.tip = tip;
      this.group.add(hg);
    }
    this._up = new THREE.Vector3(0, 1, 0);
    this._q = new THREE.Quaternion();
    this.setGrow(0);
  }

  setGrow(t) {
    t = THREE.MathUtils.clamp(t, 0, 1);
    this.grow = t;
    if (this.geo) {
      const n = Math.floor(t * this.segments) * this.radial * 6;
      this.geo.setDrawRange(0, n);
      this.mesh.visible = n > 0;
    }
    this.glowMat.uniforms.uGrow.value = t;
    if (this.head) {
      const show = t > 0.001 && t < 0.999;
      this.head.visible = show;
      if (show) {
        const u = Math.max(0.0005, t);
        this.head.position.copy(this.curve.getPointAt(u));
        const tan = this.curve.getTangentAt(u);
        this._q.setFromUnitVectors(this._up, tan);
        this.head.quaternion.copy(this._q);
      }
    }
  }

  setPulse(time, intensity) {
    this.glowMat.uniforms.uTime.value = time;
    this.glowMat.uniforms.uIntensity.value = intensity;
    this.glow.visible = intensity > 0.001 && this.grow > 0;
  }
}

// Helper: route along the floor with rounded corners, given XZ waypoints.
export function floorRoute(xz, y = 0.012, rise = []) {
  const pts = xz.map(([x, z], i) => new THREE.Vector3(x, rise[i] ?? y, z));
  return pts;
}
