import * as THREE from 'three';

/*
 * /home-light helpers shared by both scenes: exact screen colours through the ACES tone mapping and the sky
 * dome of the light studio.
 *
 * Why exact colours: both scenes render through three's OutputPass, which applies ACES filmic tone mapping to
 * every pixel, the background included. ACES greys a plain #e6ecf1 down, so the canvas would no longer match
 * the page's grey-blue around it. screenColor() inverts the tone mapping exactly (both ACES matrices invert,
 * and the curve is a ratio of quadratics, so each channel solves as a quadratic): give it the colour you want
 * on screen and the exposure, and it returns the linear colour to feed the scene.
 */

// three r160's ACESFilmicToneMapping, written as rows (the GLSL source lists columns)
const ACES_IN = new THREE.Matrix3().set(
  0.59719, 0.35458, 0.04823,
  0.076, 0.90834, 0.01566,
  0.0284, 0.13383, 0.83777,
);
const ACES_OUT = new THREE.Matrix3().set(
  1.60475, -0.53108, -0.07367,
  -0.10208, 1.10813, -0.00605,
  -0.00327, -0.07276, 1.07602,
);
const IN_INV = ACES_IN.clone().invert();
const OUT_INV = ACES_OUT.clone().invert();

// inverse of RRTAndODTFit for one channel: (v(v + a) - b) / (v(c v + d) + e) = y, solved for v >= 0
function unfit(y) {
  y = Math.min(Math.max(y, 0), 1.0);
  const A = 1 - 0.983729 * y;
  const B = 0.0245786 - 0.432951 * y;
  const C = -(0.000090537 + 0.238081 * y);
  return (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
}

/** The linear scene colour that shows as `hex` on screen after ACES at `exposure`. */
export function screenColor(hex, exposure = 1) {
  const t = new THREE.Color(hex); // linear (three converts sRGB hex on input)
  const y = new THREE.Vector3(t.r, t.g, t.b).applyMatrix3(OUT_INV);
  const v = new THREE.Vector3(unfit(y.x), unfit(y.y), unfit(y.z)).applyMatrix3(IN_INV);
  v.multiplyScalar(0.6 / exposure);
  return new THREE.Color(Math.max(0, v.x), Math.max(0, v.y), Math.max(0, v.z));
}

/** Luminance of a linear colour (what the bloom pass thresholds on). */
export const luma = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

/*
 * The light studio's sky: a dome that follows the camera, the Redington grey-blue at the horizon (the fog
 * colour, so the floor fades into it with no seam) rising to near white overhead.
 */
export function createSky({ horizon, zenith, exposure, radius = 50 }) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uHorizon: { value: screenColor(horizon, exposure) },
      uZenith: { value: screenColor(zenith, exposure) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww; // on the far plane: behind everything, never clipped
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uHorizon, uZenith;
      varying vec3 vDir;
      void main() {
        float h = smoothstep(0.02, 0.62, vDir.y);
        gl_FragColor = vec4(mix(uHorizon, uZenith, h * h * (3.0 - 2.0 * h)), 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  sky.userData.noBlueprint = true;
  sky.onBeforeRender = (renderer, scene, camera) => {
    sky.position.copy(camera.position);
    sky.updateMatrixWorld();
  };
  return sky;
}

/* exposures of the two light scenes (the colours above are solved against these) */
export const STORY_EXPOSURE = 1.4;
export const HALL_EXPOSURE = 1.35;
/* the accent family in the scenes: steel blue, as on the page */
export const INK = { deep: '#16222d', line: '#22405a', accent: '#2f6a99', slate: '#34495c', mist: '#4f6478', ink: '#0e151b' };
