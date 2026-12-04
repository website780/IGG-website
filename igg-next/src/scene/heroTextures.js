import * as THREE from 'three';
import { MONO } from './fonts.js';

// Procedural textures for the hero compute node. Everything is drawn to canvas at load,
// so the hero ships no image files. A seeded RNG keeps the artwork identical on every visit.

export function rng(seed = 7) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { srgb = true, repeat, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/* ---------- brushed metal (used as roughness + bump) ---------- */
export function brushedTexture(aniso) {
  const [c, x] = canvas(512, 512);
  const r = rng(3);
  x.fillStyle = '#b8b8b8';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const y = r() * 512;
    const g = Math.floor(150 + r() * 105);
    x.strokeStyle = `rgba(${g},${g},${g},${0.06 + r() * 0.12})`;
    x.lineWidth = 0.6 + r() * 1.2;
    const x0 = r() * 512;
    x.beginPath();
    x.moveTo(x0, y);
    x.lineTo(x0 + 60 + r() * 380, y + (r() - 0.5) * 0.8);
    x.stroke();
  }
  return tex(c, { srgb: false, repeat: [3, 1], aniso });
}

/* ---------- braided cable sleeve (bump) ---------- */
export function braidTexture(aniso) {
  const [c, x] = canvas(64, 64);
  x.fillStyle = '#000';
  x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#fff';
  x.lineWidth = 3;
  for (let i = -64; i < 128; i += 8) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke();
    x.globalAlpha = 0.6;
    x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke();
    x.globalAlpha = 1;
  }
  return tex(c, { srgb: false, repeat: [40, 1], aniso });
}

/* ---------- motherboard: solder mask, traces, vias, silkscreen ---------- */
// `toPx` maps board-space metres (x, z) to canvas pixels so silkscreen lines up with parts.
export function pcbTextures(footprints, toPx, aniso) {
  const S = 1024;
  const [c, x] = canvas(S, S);
  const [bc, b] = canvas(S, S);
  const r = rng(11);

  // solder mask
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#0e2219');
  g.addColorStop(1, '#0a1913');
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  b.fillStyle = '#000';
  b.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = `rgba(${r() > 0.5 ? 30 : 0},${40 + r() * 30},${30},${0.05})`;
    x.fillRect(r() * S, r() * S, 2, 2);
  }

  const trace = (pts, w = 1.4, alpha = 0.34) => {
    x.strokeStyle = `rgba(196,154,92,${alpha})`;
    b.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = b.lineWidth = w;
    x.lineJoin = b.lineJoin = 'round';
    for (const ctx of [x, b]) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  };

  // buses: groups of parallel traces with a 45-degree jog
  const bus = (ax, ay, bx, by, n, gap = 4.2) => {
    const horizontal = Math.abs(bx - ax) > Math.abs(by - ay);
    for (let k = 0; k < n; k++) {
      const o = (k - n / 2) * gap;
      if (horizontal) {
        const mid = ax + (bx - ax) * (0.35 + r() * 0.1);
        const dy = by - ay;
        trace([[ax, ay + o], [mid, ay + o], [mid + Math.sign(bx - ax) * Math.abs(dy), by + o], [bx, by + o]]);
      } else {
        const mid = ay + (by - ay) * (0.35 + r() * 0.1);
        const dx = bx - ax;
        trace([[ax + o, ay], [ax + o, mid], [bx + o, mid + Math.sign(by - ay) * Math.abs(dx)], [bx + o, by]]);
      }
    }
  };
  footprints.buses.forEach(([a, bb, n]) => {
    const [ax, ay] = toPx(a[0], a[1]);
    const [bx, by] = toPx(bb[0], bb[1]);
    bus(ax, ay, bx, by, n);
  });

  // random fine routing
  for (let i = 0; i < 260; i++) {
    let px = r() * S;
    let py = r() * S;
    const pts = [[px, py]];
    for (let s = 0; s < 3 + Math.floor(r() * 3); s++) {
      const len = 20 + r() * 120;
      const dir = Math.floor(r() * 4);
      if (dir === 0) px += len; else if (dir === 1) px -= len; else if (dir === 2) py += len; else py -= len;
      if (r() > 0.6) { const d = 6 + r() * 14; px += d; py += d; }
      pts.push([px, py]);
    }
    trace(pts, 0.9 + r() * 0.8, 0.18 + r() * 0.16);
  }

  // copper pours (ground planes) with hatch
  for (let i = 0; i < 9; i++) {
    const w = 60 + r() * 140, h = 40 + r() * 110, px = r() * (S - w), py = r() * (S - h);
    x.fillStyle = 'rgba(40,70,50,0.35)';
    x.fillRect(px, py, w, h);
    b.fillStyle = 'rgba(255,255,255,0.25)';
    b.fillRect(px, py, w, h);
  }

  // vias
  for (let i = 0; i < 1400; i++) {
    const px = r() * S, py = r() * S, rad = 1.2 + r() * 1.4;
    x.fillStyle = 'rgba(214,176,104,0.75)';
    x.beginPath(); x.arc(px, py, rad, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(5,10,8,0.9)';
    x.beginPath(); x.arc(px, py, rad * 0.45, 0, Math.PI * 2); x.fill();
    b.fillStyle = '#fff';
    b.beginPath(); b.arc(px, py, rad, 0, Math.PI * 2); b.fill();
  }

  // pads under parts (gold) + silkscreen outlines and reference designators
  x.font = `600 11px ${MONO}`;
  footprints.parts.forEach(([cx, cz, w, d, label]) => {
    const [px, py] = toPx(cx - w / 2, cz - d / 2);
    const [qx, qy] = toPx(cx + w / 2, cz + d / 2);
    x.strokeStyle = 'rgba(235,238,232,0.62)';
    x.lineWidth = 1.4;
    x.strokeRect(px - 5, py - 5, qx - px + 10, qy - py + 10);
    // pin-1 corner mark
    x.beginPath(); x.moveTo(px - 5, py + 6); x.lineTo(px - 5, py - 5); x.lineTo(px + 6, py - 5); x.lineWidth = 3; x.stroke();
    if (label) {
      x.fillStyle = 'rgba(235,238,232,0.7)';
      x.fillText(label, px - 4, py - 10);
    }
  });
  // small SMD pads scattered (resistors / caps)
  for (let i = 0; i < 700; i++) {
    const px = r() * S, py = r() * S, vert = r() > 0.5;
    const w = vert ? 3 : 7, h = vert ? 7 : 3;
    x.fillStyle = 'rgba(216,180,110,0.85)';
    x.fillRect(px, py, w, h);
    x.fillStyle = r() > 0.4 ? '#141416' : '#6b5a3c';
    x.fillRect(px + (vert ? 0 : 2), py + (vert ? 2 : 0), vert ? 3 : 3, vert ? 3 : 3);
    b.fillStyle = '#fff';
    b.fillRect(px, py, w, h);
  }

  // board marking
  x.fillStyle = 'rgba(235,238,232,0.75)';
  x.font = `600 16px ${MONO}`;
  x.fillText('IGG-NX2  MAINBOARD  REV 1.2', 40, S - 40);
  x.font = `500 12px ${MONO}`;
  x.fillText('ENGINEERED BY IGG TECHNOLOGY · DUBAI', 40, S - 20);
  x.fillText('94V-0   E-326 A01   2026/09', S - 260, 30);

  return { map: tex(c, { aniso }), bump: tex(bc, { srgb: false, aniso }) };
}

/* ---------- accelerator heat spreader (gold, engraved IGG mark) ---------- */
export function ihsTextures(aniso) {
  const S = 512;
  const [c, x] = canvas(S, S);
  const [bc, b] = canvas(S, S);
  const r = rng(5);
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#f2cd86');
  g.addColorStop(0.5, '#dcab58');
  g.addColorStop(1, '#c48d3c');
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, S, S);
  // fine lapping marks
  for (let i = 0; i < 1600; i++) {
    const cx = S / 2, cy = S / 2, rad = r() * S * 0.7, a0 = r() * Math.PI * 2;
    x.strokeStyle = `rgba(255,240,210,${0.04 + r() * 0.05})`;
    x.lineWidth = 0.7;
    x.beginPath(); x.arc(cx, cy, rad, a0, a0 + 0.2 + r() * 0.6); x.stroke();
  }

  const engrave = (draw, w) => {
    for (const [ctx, col] of [[x, 'rgba(110,70,20,0.75)'], [b, '#3a3a3a']]) {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = w;
      draw(ctx);
    }
  };
  // IGG node mark
  const cx = S / 2, cy = S * 0.44, s = S * 0.3;
  const inner = [], outer = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; inner.push([cx + Math.cos(a) * s * 0.42, cy + Math.sin(a) * s * 0.42]); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.9; outer.push([cx + Math.cos(a) * s * 0.85, cy + Math.sin(a) * s * 0.85]); }
  engrave((ctx) => {
    inner.forEach(([nx, ny], i) => {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
      const o = outer[i % 5];
      ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo((nx + o[0]) / 2 + 8, (ny + o[1]) / 2 - 8, o[0], o[1]); ctx.stroke();
    });
    [...inner.map((p) => [...p, s * 0.06]), ...outer.map((p) => [...p, s * 0.1])].forEach(([nx, ny, rad]) => {
      ctx.beginPath(); ctx.arc(nx, ny, rad, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.13, 0, Math.PI * 2); ctx.fill();
  }, 3);
  engrave((ctx) => {
    ctx.font = `600 22px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('IGG  INTELLIGENCE  CORE', S / 2, S * 0.83);
    ctx.font = `500 15px ${MONO}`;
    ctx.fillText('IX-1  ·  2026  ·  DXB', S / 2, S * 0.89);
  }, 1);
  // data-matrix code
  for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) {
    if (i === 0 || j === 13 || r() > 0.52) {
      x.fillStyle = 'rgba(110,70,20,0.7)';
      x.fillRect(40 + i * 5, 40 + j * 5, 4, 4);
    }
  }
  return { map: tex(c, { aniso }), bump: tex(bc, { srgb: false, aniso }) };
}

/* ---------- memory module heat spreader ---------- */
export function dimmTexture(aniso) {
  const [c, x] = canvas(512, 128);
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#1d1f25');
  g.addColorStop(1, '#121318');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 128);
  x.fillStyle = '#d6a04a';
  x.fillRect(0, 6, 512, 5);
  x.fillStyle = 'rgba(200,205,220,0.55)';
  x.font = `600 22px ${MONO}`;
  x.fillText('IGG  DDR5-6400  64GB', 22, 62);
  x.font = `500 14px ${MONO}`;
  x.fillStyle = 'rgba(200,205,220,0.35)';
  x.fillText('RDIMM ECC  1.1V  2Rx4', 22, 90);
  x.fillStyle = '#e8e6e0';
  x.fillRect(372, 44, 118, 56);
  x.fillStyle = '#111';
  const r = rng(9);
  for (let i = 0; i < 46; i++) { const w = r() > 0.6 ? 2 : 1; x.fillRect(380 + i * 2.2, 52, w, 26); }
  x.font = `500 10px ${MONO}`;
  x.fillText('S/N 26A0F4', 382, 93);
  return tex(c, { aniso });
}

/* ---------- drive sled front ---------- */
export function sledTexture(aniso) {
  const [c, x] = canvas(128, 256);
  x.fillStyle = '#22252c';
  x.fillRect(0, 0, 128, 256);
  // honeycomb vent
  x.fillStyle = '#06070a';
  for (let j = 0; j < 15; j++) for (let i = 0; i < 6; i++) {
    const px = 18 + i * 18 + (j % 2) * 9, py = 18 + j * 10.5;
    x.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; x.lineTo(px + Math.cos(a) * 5.4, py + Math.sin(a) * 5.4); }
    x.closePath(); x.fill();
  }
  // latch
  x.fillStyle = '#2f333c';
  x.fillRect(10, 186, 108, 56);
  x.fillStyle = '#d6a04a';
  x.fillRect(10, 186, 108, 3);
  x.fillStyle = 'rgba(220,224,235,0.55)';
  x.font = `600 12px ${MONO}`;
  x.fillText('NVMe', 16, 214);
  x.font = `500 10px ${MONO}`;
  x.fillText('7.68TB', 16, 230);
  return tex(c, { aniso });
}

/* ---------- labels ---------- */
export function stickerTexture(aniso) {
  const [c, x] = canvas(512, 192);
  x.fillStyle = '#ecebe6';
  x.fillRect(0, 0, 512, 192);
  x.fillStyle = '#121433';
  x.font = `700 28px ${MONO}`;
  x.fillText('IGG TECHNOLOGY', 24, 46);
  x.font = `500 18px ${MONO}`;
  x.fillText('COMPUTE NODE  N-01', 24, 78);
  x.fillText('S/N IGG26-0X5F-0142', 24, 104);
  x.fillStyle = '#d6a04a';
  x.fillRect(24, 118, 300, 4);
  const r = rng(21);
  x.fillStyle = '#111';
  for (let i = 0; i < 120; i++) { const w = r() > 0.6 ? 3 : 1.5; x.fillRect(24 + i * 2.5, 134, w, 40); }
  for (let i = 0; i < 18; i++) for (let j = 0; j < 18; j++) if (i < 3 && j < 3 ? true : r() > 0.5) x.fillRect(370 + i * 7, 40 + j * 7, 6, 6);
  return tex(c, { aniso });
}

export function psuTexture(aniso) {
  const [c, x] = canvas(256, 128);
  x.fillStyle = '#1b1d22';
  x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#06070a';
  for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) {
    x.beginPath(); x.arc(14 + i * 13 + (j % 2) * 6.5, 12 + j * 12, 4.2, 0, Math.PI * 2); x.fill();
  }
  return tex(c, { aniso, repeat: [1, 1] });
}

/* ---------- soft radial glow for the accelerator halo ---------- */
export function glowTexture() {
  const [c, x] = canvas(256, 256);
  const g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,214,140,1)');
  g.addColorStop(0.35, 'rgba(255,170,60,0.55)');
  g.addColorStop(1, 'rgba(255,150,40,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return tex(c);
}
