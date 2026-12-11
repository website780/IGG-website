import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MONO } from './fonts.js';

export const BRAND = {
  navy: new THREE.Color('#303b44'),
  gold: new THREE.Color('#91b2cd'),
  ink: new THREE.Color('#050709'),
};

/* ---------- geometry helpers ---------- */

// Rounded box that keeps a plain box proxy for clean blueprint edges.
export function rbox(w, h, d, r = 0.004, seg = 2) {
  const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 1e-4));
  g.userData.proxy = new THREE.BoxGeometry(w, h, d);
  return g;
}

export function mesh(geo, mat, { cast = true, receive = true, name } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  if (name) m.name = name;
  return m;
}

/* ---------- studio environment (controlled reflections) ---------- */

// A moody dark purple "photo studio": gradient dome + a few soft boxes. Keeps metal
// reflections believable without the very hot panels of RoomEnvironment.
export function createStudioEnvironment() {
  const env = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: /* glsl */ `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vP;
        void main(){
          float h = vP.y;
          // purple-grey sky for reflections, to match the purple ground
          vec3 top = vec3(0.245, 0.253, 0.26);
          vec3 mid = vec3(0.087, 0.09, 0.092);
          vec3 bot = vec3(0.028, 0.028, 0.029);
          vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.9, h)) : mix(mid, bot, smoothstep(0.0, 0.4, -h));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    })
  );
  env.add(sky);
  const panel = (w, h, color, k, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(7, 3.5, '#f6fbff', 2.0, [3, 8, 4]); // key softbox, above front-right
  panel(3, 7, '#a5acb1', 1.3, [-9, 3, -1]); // cool side wall
  panel(5, 1.4, '#e0eefa', 1.1, [7, 2, -6]); // lavender rim strip
  panel(10, 2.5, '#ffffff', 0.45, [0, 2.5, 10]); // broad front fill
  return env;
}

/* ---------- procedural textures ---------- */

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

// Light oak desk top with long grain streaks.
function woodTexture(maxAniso) {
  const [c, x] = canvas(2048, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#b48c64');
  g.addColorStop(0.5, '#a9805a');
  g.addColorStop(1, '#b89068');
  x.fillStyle = g;
  x.fillRect(0, 0, 2048, 512);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 520; i++) {
    const y = rnd() * 512;
    const amp = 2 + rnd() * 10;
    const freq = 0.002 + rnd() * 0.004;
    const ph = rnd() * 6.28;
    const dark = rnd() > 0.5;
    x.strokeStyle = dark ? `rgba(70,42,20,${0.03 + rnd() * 0.09})` : `rgba(235,200,160,${0.02 + rnd() * 0.06})`;
    x.lineWidth = 0.6 + rnd() * 2.2;
    x.beginPath();
    for (let px = 0; px <= 2048; px += 16) {
      const py = y + Math.sin(px * freq + ph) * amp + Math.sin(px * freq * 3.1 + ph) * amp * 0.25;
      px === 0 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.stroke();
  }
  // a few knots
  for (let k = 0; k < 4; k++) {
    const kx = rnd() * 2048, ky = rnd() * 512;
    const rg = x.createRadialGradient(kx, ky, 0, kx, ky, 26 + rnd() * 20);
    rg.addColorStop(0, 'rgba(80,48,24,0.35)');
    rg.addColorStop(1, 'rgba(80,48,24,0)');
    x.fillStyle = rg;
    x.fillRect(kx - 60, ky - 60, 120, 120);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

// Front bezel textures for rack devices.
function deviceTexture(kind, maxAniso) {
  const W = 1024, H = kind === 'storage' ? 384 : kind === 'server2u' ? 192 : 96;
  const [c, x] = canvas(W, H);
  x.fillStyle = '#16171c';
  x.fillRect(0, 0, W, H);
  // ears
  x.fillStyle = '#0f1013';
  x.fillRect(0, 0, 40, H);
  x.fillRect(W - 40, 0, 40, H);
  x.fillStyle = '#2a2c33';
  [[20, H * 0.3], [20, H * 0.7], [W - 20, H * 0.3], [W - 20, H * 0.7]].forEach(([a, b]) => {
    x.beginPath(); x.arc(a, b, 6, 0, Math.PI * 2); x.fill();
  });

  if (kind === 'switch') {
    // 2 x 24 RJ45 ports + 4 SFP cages
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 24; i++) {
        const px = 120 + i * 30 + Math.floor(i / 6) * 14;
        const py = 14 + r * 38;
        x.fillStyle = '#060606';
        x.fillRect(px, py, 24, 26);
        x.fillStyle = '#26282f';
        x.fillRect(px + 4, py + 18, 16, 6);
      }
    }
    for (let i = 0; i < 4; i++) {
      x.fillStyle = '#08090b';
      x.fillRect(880 + i * 30, 30, 24, 34);
      x.strokeStyle = '#3a3d46';
      x.strokeRect(880 + i * 30, 30, 24, 34);
    }
    x.fillStyle = '#9aa0ad';
    x.font = `600 13px ${MONO}`;
    x.fillText('CORE-SW-01', 60, 54);
  } else if (kind === 'patch') {
    for (let i = 0; i < 24; i++) {
      const px = 120 + i * 32 + Math.floor(i / 12) * 30;
      x.fillStyle = '#060606';
      x.fillRect(px, 30, 24, 28);
      x.fillStyle = '#5c6070';
      x.font = `10px ${MONO}`;
      x.fillText(String(i + 1).padStart(2, '0'), px + 5, 78);
    }
  } else if (kind === 'manager') {
    for (let i = 0; i < 6; i++) {
      x.fillStyle = '#0b0c0f';
      x.fillRect(110 + i * 140, 18, 90, 60);
    }
  } else if (kind === 'blank') {
    x.fillStyle = '#121317';
    x.fillRect(40, 0, W - 80, H);
    x.strokeStyle = 'rgba(255,255,255,0.04)';
    x.strokeRect(44, 4, W - 88, H - 8);
  } else {
    // servers / storage: drive bays + vent grille
    const rows = kind === 'storage' ? 4 : kind === 'server2u' ? 2 : 1;
    const bayW = kind === 'storage' ? 70 : 78;
    const bays = kind === 'storage' ? 12 : 8;
    const rowH = (H - 16) / rows;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < bays; i++) {
        const px = 60 + i * (bayW + 6);
        const py = 8 + r * rowH;
        const g = x.createLinearGradient(px, py, px, py + rowH - 6);
        g.addColorStop(0, '#2a2c33');
        g.addColorStop(1, '#1b1c21');
        x.fillStyle = g;
        x.fillRect(px, py, bayW, rowH - 6);
        x.fillStyle = '#0c0d10';
        for (let s = 0; s < 6; s++) x.fillRect(px + 8 + s * 10, py + 6, 5, rowH - 18);
      }
    }
    // honeycomb vent on the right
    const vx0 = 60 + bays * (bayW + 6) + 20;
    x.fillStyle = '#08090b';
    for (let vy = 10; vy < H - 6; vy += 9) {
      for (let vx = vx0 + ((vy / 9) % 2) * 5; vx < W - 70; vx += 10) {
        x.beginPath(); x.arc(vx, vy, 3, 0, Math.PI * 2); x.fill();
      }
    }
    // purple pull tab (brand accent)
    x.fillStyle = '#62798c';
    x.fillRect(W - 66, H / 2 - 14, 8, 28);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

// Subtle fabric noise for seat/desk mat (used as roughness/bump detail)
function noiseTexture() {
  const [c, x] = canvas(256, 256);
  const img = x.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.random() * 60;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

/* ---------- material library ---------- */

export function createMaterials(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const noise = noiseTexture();

  const M = {
    wood: new THREE.MeshStandardMaterial({ map: woodTexture(aniso), roughness: 0.52, metalness: 0.0, envMapIntensity: 0.55 }),
    frame: new THREE.MeshStandardMaterial({ color: '#17181d', roughness: 0.42, metalness: 0.65, envMapIntensity: 0.7 }),
    frameLight: new THREE.MeshStandardMaterial({ color: '#202229', roughness: 0.5, metalness: 0.55, envMapIntensity: 0.6 }),
    alu: new THREE.MeshStandardMaterial({ color: '#b4b7bf', roughness: 0.32, metalness: 1.0, envMapIntensity: 1.0 }),
    aluDark: new THREE.MeshStandardMaterial({ color: '#2a2c32', roughness: 0.3, metalness: 0.9, envMapIntensity: 0.9 }),
    aluMatte: new THREE.MeshStandardMaterial({ color: '#5d6069', roughness: 0.62, metalness: 0.85, envMapIntensity: 0.8 }),
    plastic: new THREE.MeshStandardMaterial({ color: '#121317', roughness: 0.45, metalness: 0.0, envMapIntensity: 0.6 }),
    keycap: new THREE.MeshStandardMaterial({ color: '#1a1b20', roughness: 0.6, metalness: 0.0, envMapIntensity: 0.4 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#0d0e0e', roughness: 0.8, metalness: 0.0 }),
    fabric: new THREE.MeshStandardMaterial({ color: '#272a35', roughness: 0.95, metalness: 0.0, roughnessMap: noise, envMapIntensity: 0.3 }),
    mesh: new THREE.MeshStandardMaterial({ color: '#16171d', roughness: 0.85, metalness: 0.1, roughnessMap: noise, envMapIntensity: 0.3 }),
    mat: new THREE.MeshStandardMaterial({ color: '#1e2029', roughness: 0.96, metalness: 0.0, roughnessMap: noise, envMapIntensity: 0.2 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#d7d9de', roughness: 0.14, metalness: 1.0, envMapIntensity: 1.0 }),
    ceramic: new THREE.MeshStandardMaterial({ color: '#dedad2', roughness: 0.55, metalness: 0.0, envMapIntensity: 0.6 }),
    mug: new THREE.MeshStandardMaterial({ color: '#5d6c78', roughness: 0.35, metalness: 0.0, envMapIntensity: 0.7 }),
    leaf: new THREE.MeshStandardMaterial({ color: '#2d5b3b', roughness: 0.6, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.5 }),
    soil: new THREE.MeshStandardMaterial({ color: '#1c140e', roughness: 1 }),
    gold: new THREE.MeshStandardMaterial({ color: BRAND.gold, roughness: 0.28, metalness: 1.0, envMapIntensity: 1.1 }),
    devices: {
      server1u: deviceTexture('server1u', aniso),
      server2u: deviceTexture('server2u', aniso),
      storage: deviceTexture('storage', aniso),
      switch: deviceTexture('switch', aniso),
      patch: deviceTexture('patch', aniso),
      manager: deviceTexture('manager', aniso),
      blank: deviceTexture('blank', aniso),
    },
  };

  M.cable = {
    // /home-light: a dark steel-blue fibre, so it reads on the pale floor
    fiber: new THREE.MeshStandardMaterial({ color: '#244e72', roughness: 0.42, metalness: 0.05, envMapIntensity: 0.7 }),
    green: new THREE.MeshStandardMaterial({ color: '#5d6c78', roughness: 0.5, metalness: 0.0, envMapIntensity: 0.6 }),
    black: new THREE.MeshStandardMaterial({ color: '#101114', roughness: 0.55, metalness: 0.0, envMapIntensity: 0.5 }),
    grey: new THREE.MeshStandardMaterial({ color: '#5a5e69', roughness: 0.5, metalness: 0.0, envMapIntensity: 0.5 }),
  };
  return M;
}
