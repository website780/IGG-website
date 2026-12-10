import * as THREE from 'three';
import { rng } from '../heroTextures.js';

/*
 * Procedural textures for the data hall (drawn to canvas at load, no image files).
 *
 * Rack atlas (1024 x 1024): the left 3/4 is the rack front (door, devices), the right 1/4 is plain
 * side metal used for every other face. LEDs sit on a fixed 96 x 128 grid over the front area, one
 * LED per cell, so the shader can give each LED its own blink from the cell index alone (see
 * RACK_GRID). That keeps linear filtering and mipmaps, so distant LEDs don't shimmer.
 */

export const FRONT_U = 0.75;
export const RACK_GRID = [96, 128];

const LED = {
  gold: '#a8cfef',
  green: '#46ffa0',
  blue: '#edeff1', // cool white: no blue in the hall
  white: '#f1f2f3',
};

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

export function rackTextures(aniso = 8) {
  const S = 1024;
  const FW = S * FRONT_U; // 768
  const CELL = FW / RACK_GRID[0]; // 8 px
  const [c, x] = canvas(S, S);
  const [ce, e] = canvas(S, S);
  const r = rng(11);

  e.fillStyle = '#000';
  e.fillRect(0, 0, S, S);

  // side metal
  x.fillStyle = '#0e1310';
  x.fillRect(FW, 0, S - FW, S);
  x.globalAlpha = 0.25;
  for (let i = 0; i < 60; i++) {
    x.fillStyle = r() > 0.5 ? '#222527' : '#0a0d0b';
    x.fillRect(FW + r() * (S - FW), 0, 1, S);
  }
  x.globalAlpha = 1;

  // door frame and the bay behind it
  x.fillStyle = '#222426';
  x.fillRect(0, 0, FW, S);
  x.fillStyle = '#0a0f0c';
  const bx = 40, by = 34, bw = FW - 80, bh = S - 68;
  x.fillRect(bx, by, bw, bh);

  // devices, one U row at a time (42U)
  const U = bh / 42;
  const led = (px, py, col) => {
    // snap to the centre of the LED grid cell so each LED owns exactly one cell
    const cx = Math.floor(px / CELL), cy = Math.floor(py / CELL);
    e.fillStyle = col;
    e.fillRect(cx * CELL + 2, cy * CELL + 3, 4, 2);
  };
  let u = 0;
  while (u < 42) {
    const roll = r();
    const kind = roll < 0.5 ? 's1' : roll < 0.72 ? 's2' : roll < 0.82 ? 'st' : roll < 0.9 ? 'sw' : 'bl';
    const units = { s1: 1, s2: 2, st: 4, sw: 1, bl: 1 }[kind];
    if (u + units > 42) { u++; continue; }
    const y0 = by + bh - (u + units) * U;
    const h = units * U - 1.5;
    if (kind === 'bl') {
      x.fillStyle = '#101512';
      x.fillRect(bx + 4, y0, bw - 8, h);
    } else {
      x.fillStyle = kind === 'sw' ? '#212426' : '#26292b';
      x.fillRect(bx + 4, y0, bw - 8, h);
      // drive bays / ports
      const bays = kind === 'st' ? 12 : kind === 'sw' ? 24 : 8;
      const rows = kind === 'st' ? 3 : kind === 's2' ? 2 : 1;
      const area = bw - 150;
      const bw2 = area / bays;
      for (let row = 0; row < rows; row++) {
        const ry = y0 + 3 + (row * (h - 6)) / rows;
        const rh = (h - 6) / rows - 2;
        for (let i = 0; i < bays; i++) {
          const rx = bx + 20 + i * bw2;
          x.fillStyle = kind === 'sw' ? '#0c110e' : '#333436';
          x.fillRect(rx, ry, bw2 - 3, rh);
          if (kind !== 'sw') {
            x.fillStyle = '#181a1c';
            x.fillRect(rx + 2, ry + rh * 0.35, bw2 - 7, 1);
          }
          if (r() < (kind === 'sw' ? 0.7 : 0.85)) led(rx + bw2 - 8, ry + rh * 0.5, kind === 'sw' ? (r() < 0.8 ? LED.green : LED.gold) : LED.gold);
        }
      }
      // status LEDs and handle on the right
      x.fillStyle = '#393b3d';
      x.fillRect(bx + bw - 26, y0 + 2, 6, h - 4);
      led(bx + bw - 100, y0 + h * 0.5, r() < 0.8 ? LED.blue : LED.white);
      if (r() < 0.6) led(bx + bw - 80, y0 + h * 0.5, LED.green);
    }
    u += units;
  }

  // perforated door: a light, low-contrast dot mesh (kept faint so it can't moire at distance)
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let yy = by; yy < by + bh; yy += 6) for (let xx = bx; xx < bx + bw; xx += 6) x.fillRect(xx, yy, 3, 3);
  // door edges, hinge side and handle
  x.fillStyle = '#323435';
  x.fillRect(bx - 6, by - 6, bw + 12, 4);
  x.fillRect(bx - 6, by + bh + 2, bw + 12, 4);
  x.fillRect(bx - 6, by - 6, 4, bh + 12);
  x.fillRect(bx + bw + 2, by - 6, 4, bh + 12);
  x.fillStyle = '#4d5052';
  x.fillRect(FW - 30, S * 0.42, 8, S * 0.16);
  // IGG plate near the top
  x.fillStyle = '#38393b';
  x.fillRect(bx + 14, 10, 90, 16);
  e.fillStyle = LED.gold;
  e.fillRect(bx + 18, 16, 6, 4);

  return { map: tex(c, { aniso }), emissive: tex(ce, { aniso }) };
}

/* The core monolith: purple seams and a faint grid on black glass. */
export function coreTextures(aniso = 8) {
  const [c, x] = canvas(256, 512);
  const [ce, e] = canvas(256, 512);
  x.fillStyle = '#080c09';
  x.fillRect(0, 0, 256, 512);
  e.fillStyle = '#000';
  e.fillRect(0, 0, 256, 512);
  x.strokeStyle = 'rgba(117, 123, 128,0.25)';
  for (let i = 16; i < 512; i += 16) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  e.fillStyle = '#a8cfef';
  e.fillRect(14, 20, 3, 472);
  e.fillRect(239, 20, 3, 472);
  e.fillRect(14, 20, 228, 3);
  for (let i = 0; i < 9; i++) e.fillRect(60, 120 + i * 22, 136 * (0.35 + ((i * 37) % 10) / 15), 4);
  return { map: tex(c, { aniso }), emissive: tex(ce, { aniso }) };
}
