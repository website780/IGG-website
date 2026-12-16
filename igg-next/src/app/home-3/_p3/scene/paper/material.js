import * as THREE from 'three';

/*
 * How the paper looks: purple on one side and pale lilac on the other, with a little grain, darker inside a fold,
 * and some light coming through it from behind. Shadows are sharp where the paper touches something and go soft with
 * distance, the way they do from a window.
 */

/** the light's view of the scene, in world units; soft shadows need to know how large it is */
export const LIGHT = { dir: new THREE.Vector3(-0.5, 0.78, 0.42).normalize(), half: 15, near: 1, far: 60, size: 0.11 };

const SOFT = (taps) => /* glsl */ `
  vec2 spot(int i, float n, float turn) { float a = float(i) * 2.39996 + turn; return sqrt((float(i) + 0.5) / n) * vec2(cos(a), sin(a)); }
  float softShadow(sampler2D map, vec3 c) {
    float turn = 6.28318 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    // how the surface itself slopes away from the light, so that it does not shade itself
    vec3 dx = dFdx(c), dy = dFdy(c);
    float det = dx.x * dy.y - dx.y * dy.x;
    vec2 slope = abs(det) > 1e-12 ? vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det : vec2(0.0);
    slope = clamp(slope, -2.5, 2.5);
    float seen = 0.0, sum = 0.0;
    for (int i = 0; i < ${taps}; i++) {
      vec2 o = spot(i, ${taps}.0, turn) * REACH;
      float z = unpackRGBAToDepth(texture2D(map, c.xy + o));
      if (z < c.z + dot(o, slope) - 0.0012) { seen += 1.0; sum += z; }
    }
    if (seen < 0.5) return 1.0;
    float blur = clamp((c.z - sum / seen) * SPREAD, 0.0011, REACH);
    float lit = 0.0;
    for (int i = 0; i < ${taps + 4}; i++) {
      vec2 o = spot(i, ${taps + 4}.0, turn) * blur;
      lit += step(c.z + dot(o, slope) - 0.0009, unpackRGBAToDepth(texture2D(map, c.xy + o)));
    }
    return lit / ${taps + 4}.0;
  }
`;

/** swaps three's shadow lookup for the soft one above */
function soften(shader, taps) {
  const wide = LIGHT.half * 2;
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment
    .replace('float getShadow(', `
      #define REACH ${(0.62 / wide).toFixed(5)}
      #define SPREAD ${(((LIGHT.far - LIGHT.near) * LIGHT.size) / wide).toFixed(5)}
      ${SOFT(taps)}
      float getShadow(`)
    .replace('#if defined( SHADOWMAP_TYPE_PCF )', 'return softShadow( shadowMap, shadowCoord.xyz );\n#if defined( SHADOWMAP_TYPE_PCF )');
  shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', chunk);
}

/* a small tile of paper grain: fine speckle and short fibres */
function grain() {
  const size = 512, c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  let s = 9;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rnd() + rnd() - 1) * 46;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.lineWidth = 1;
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * size, y = rnd() * size, a = rnd() * 6.28, l = 5 + rnd() * 16, bend = (rnd() - 0.5) * 9;
    g.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 - Math.sin(a) * bend, y + Math.sin(a) * l * 0.5 + Math.cos(a) * bend, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const colour = (hex) => ({ value: new THREE.Color(hex) });

/** the sheet itself */
export function sheetMaterial(taps) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.shadowSide = THREE.DoubleSide;
  m.userData.grain = grain();
  m.onBeforeCompile = (sh) => {
    soften(sh, taps);
    Object.assign(sh.uniforms, { uFront: colour('#9a5bd6'), uBack: colour('#eadff8'), uAmber: colour('#f0b25a'), tGrain: { value: m.userData.grain }, uSun: { value: LIGHT.dir } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aCrease; attribute float aAmber; varying vec4 vCrease; varying vec2 vGrain; varying float vAmber; varying vec3 vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrease = aCrease; vGrain = uv; vAmber = aAmber; vFace = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uFront, uBack, uAmber, uSun; uniform sampler2D tGrain; varying vec4 vCrease; varying vec2 vGrain; varying float vAmber; varying vec3 vFace;')
      .replace('#include <map_fragment>', `
        float face = gl_FrontFacing ? 1.0 : -1.0;
        vec3 paper = mix(gl_FrontFacing ? uFront : uBack, uAmber, vAmber * (gl_FrontFacing ? 0.9 : 0.7));
        paper *= 0.93 + 0.14 * texture2D(tGrain, vGrain).r + 0.05 * (texture2D(tGrain, vGrain * 0.23).r - 0.5);
        // inside a fold less light arrives; along the outside of one the paper is worn a little lighter
        vec2 turn = clamp(vCrease.zw * face, -1.6, 1.6);
        vec2 inside = max(turn, 0.0) * exp(-vCrease.xy / 0.42), worn = smoothstep(0.1, 0.8, -turn) * exp(-vCrease.xy / 0.016);
        paper *= 1.0 - 0.2 * min(inside.x + inside.y, 1.6);
        paper = mix(paper, vec3(1.0), 0.2 * min(worn.x + worn.y, 1.0));
        diffuseColor.rgb = paper;`)
      // light that comes through the paper from the other side
      .replace('#include <opaque_fragment>', `
        float through = max(0.0, -dot(normalize(vFace) * face, uSun));
        outgoingLight += diffuseColor.rgb * mix(uFront, vec3(1.0), 0.55) * through * 0.3;
        #include <opaque_fragment>`);
  };
  return m;
}

/** everything else made of paper: vertex colours, same shadows */
export function cardMaterial(taps) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => soften(sh, taps);
  return m;
}

/** the table: invisible except for the shadows on it, so the page shows through */
export function tableMaterial(taps) {
  const m = new THREE.ShadowMaterial({ color: '#4a2478', opacity: 0.3 });
  m.onBeforeCompile = (sh) => soften(sh, taps);
  return m;
}
