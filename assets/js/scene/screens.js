import * as THREE from 'three';

// Live dashboard UIs drawn to canvas and used as emissive maps on the monitors.
const W = 1280, H = 720;
const C = {
  bg0: '#060823', bg1: '#0b0f33', panel: 'rgba(255,255,255,0.035)', line: 'rgba(255,255,255,0.08)',
  text: '#e9ebf7', muted: '#8a90b8', gold: '#f0b34a', cyan: '#6fd0ff', green: '#4fe3a1', red: '#ff6b6b', amber: '#ffb547',
};
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SANS = 'Inter, system-ui, sans-serif';

function rr(x, px, py, w, h, r) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

function logoMark(x, cx, cy, s, alpha = 1) {
  // abstract IGG node mark: gold core + orbiting navy/white nodes
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    nodes.push([cx + Math.cos(a) * s * 0.42, cy + Math.sin(a) * s * 0.42, s * 0.07]);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.9;
    nodes.push([cx + Math.cos(a) * s * 0.85, cy + Math.sin(a) * s * 0.85, s * 0.12]);
  }
  x.globalAlpha = alpha;
  x.strokeStyle = C.gold;
  x.lineWidth = Math.max(1, s * 0.02);
  for (let i = 0; i < 6; i++) {
    const n = nodes[i];
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(n[0], n[1]); x.stroke();
    const o = nodes[6 + (i % 5)];
    x.beginPath(); x.moveTo(n[0], n[1]); x.quadraticCurveTo((n[0] + o[0]) / 2 + 6, (n[1] + o[1]) / 2 - 6, o[0], o[1]); x.stroke();
  }
  nodes.forEach(([nx, ny, r]) => {
    x.fillStyle = '#26307f';
    x.beginPath(); x.arc(nx, ny, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = C.gold; x.lineWidth = Math.max(1, r * 0.25); x.stroke();
  });
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, s * 0.16);
  g.addColorStop(0, '#fff3cf'); g.addColorStop(0.4, C.gold); g.addColorStop(1, 'rgba(240,179,74,0)');
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, s * 0.16, 0, Math.PI * 2); x.fill();
  x.globalAlpha = 1;
}

function frame(x, title, t) {
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg0);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // top bar
  x.fillStyle = 'rgba(255,255,255,0.03)';
  x.fillRect(0, 0, W, 64);
  logoMark(x, 40, 32, 34);
  x.fillStyle = C.text;
  x.font = `600 22px ${SANS}`;
  x.fillText('IGG', 72, 40);
  x.fillStyle = C.muted;
  x.font = `500 18px ${MONO}`;
  x.fillText(title, 122, 40);
  const blink = (Math.sin(t * 4) + 1) / 2;
  x.fillStyle = `rgba(79,227,161,${0.5 + blink * 0.5})`;
  x.beginPath(); x.arc(W - 150, 33, 6, 0, Math.PI * 2); x.fill();
  x.fillStyle = C.green;
  x.font = `600 16px ${MONO}`;
  x.fillText('LIVE', W - 136, 39);
  const d = new Date();
  x.fillStyle = C.muted;
  x.fillText(d.toTimeString().slice(0, 8), W - 92, 39);
}

function panel(x, px, py, w, h, label) {
  rr(x, px, py, w, h, 14);
  x.fillStyle = C.panel; x.fill();
  x.strokeStyle = C.line; x.lineWidth = 1.5; x.stroke();
  if (label) {
    x.fillStyle = C.muted;
    x.font = `500 15px ${MONO}`;
    x.fillText(label.toUpperCase(), px + 20, py + 32);
  }
}

function kpi(x, px, py, w, h, label, value, color = C.text) {
  panel(x, px, py, w, h, label);
  x.fillStyle = color;
  x.font = `600 44px ${SANS}`;
  x.fillText(value, px + 20, py + h - 26);
}

function series(t, n, seed, speed = 1) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = i + t * speed * 6;
    out.push(0.5 + 0.22 * Math.sin(k * 0.21 + seed) + 0.14 * Math.sin(k * 0.53 + seed * 2) + 0.06 * Math.sin(k * 1.7 + seed));
  }
  return out;
}

function areaChart(x, px, py, w, h, data, color) {
  const step = w / (data.length - 1);
  x.beginPath();
  data.forEach((v, i) => {
    const X = px + i * step, Y = py + h - v * h;
    i ? x.lineTo(X, Y) : x.moveTo(X, Y);
  });
  x.strokeStyle = color; x.lineWidth = 3; x.stroke();
  x.lineTo(px + w, py + h); x.lineTo(px, py + h); x.closePath();
  const g = x.createLinearGradient(0, py, 0, py + h);
  g.addColorStop(0, color + '55'); g.addColorStop(1, color + '00');
  x.fillStyle = g; x.fill();
  // grid
  x.strokeStyle = C.line; x.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    x.beginPath(); x.moveTo(px, py + (h / 4) * i); x.lineTo(px + w, py + (h / 4) * i); x.stroke();
  }
}

function drawNOC(x, t) {
  frame(x, 'NOC · Network operations', t);
  // throughput
  panel(x, 32, 88, 760, 330, 'Throughput · core uplinks');
  areaChart(x, 52, 150, 720, 240, series(t, 60, 1.3), C.gold);
  areaChart(x, 52, 150, 720, 240, series(t, 60, 4.1).map((v) => v * 0.6), C.cyan);
  x.fillStyle = C.text; x.font = `600 30px ${SANS}`;
  x.fillText((8.2 + Math.sin(t) * 0.4).toFixed(1) + ' Gb/s', 600, 128);

  // topology
  panel(x, 812, 88, 436, 330, 'Topology');
  const nodes = [[1030, 250, 16], [900, 180, 10], [1160, 180, 10], [900, 330, 10], [1160, 330, 10], [1030, 140, 8], [1030, 370, 8]];
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[0], b = nodes[i];
    x.strokeStyle = 'rgba(111,208,255,0.35)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    const f = (t * 0.6 + i * 0.17) % 1;
    x.fillStyle = C.gold;
    x.beginPath(); x.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 4, 0, Math.PI * 2); x.fill();
  }
  nodes.forEach(([nx, ny, r], i) => {
    x.fillStyle = i === 0 ? C.gold : '#2a3488';
    x.beginPath(); x.arc(nx, ny, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = i === 0 ? '#fff1c9' : C.cyan; x.lineWidth = 2; x.stroke();
  });

  kpi(x, 32, 440, 290, 140, 'Availability', '99.99%', C.green);
  kpi(x, 340, 440, 290, 140, 'Managed endpoints', (1284 + Math.floor(t) % 3).toLocaleString());
  kpi(x, 648, 440, 290, 140, 'Sites online', '6 / 6');
  kpi(x, 956, 440, 292, 140, 'Open P1', '0', C.gold);

  // bottom ticker
  x.fillStyle = C.muted; x.font = `500 16px ${MONO}`;
  x.fillText('DXB-HQ ●  AUH ●  RUH ●  SD-WAN healthy · latency 11 ms · loss 0.00%', 32, 630);
  x.fillStyle = C.line; x.fillRect(32, 650, 1216, 2);
  x.fillStyle = C.gold; x.fillRect(32, 650, 1216 * ((t * 0.08) % 1), 2);
}

function drawSOC(x, t) {
  frame(x, 'SOC · Threat detection & response', t);
  // posture gauge
  panel(x, 32, 88, 380, 330, 'Security posture');
  const cx = 222, cy = 285, r = 110;
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 18;
  x.beginPath(); x.arc(cx, cy, r, Math.PI * 0.8, Math.PI * 2.2); x.stroke();
  const v = 0.96;
  const gg = x.createLinearGradient(cx - r, 0, cx + r, 0);
  gg.addColorStop(0, C.cyan); gg.addColorStop(1, C.gold);
  x.strokeStyle = gg;
  x.beginPath(); x.arc(cx, cy, r, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * v)); x.stroke();
  x.lineCap = 'butt';
  x.fillStyle = C.text; x.font = `700 64px ${SANS}`;
  x.textAlign = 'center'; x.fillText('96', cx, cy + 16);
  x.fillStyle = C.muted; x.font = `500 16px ${MONO}`; x.fillText('ZERO TRUST', cx, cy + 46);
  x.textAlign = 'left';

  // events bars
  panel(x, 432, 88, 816, 330, 'Events · last 24 h');
  const bars = 36;
  for (let i = 0; i < bars; i++) {
    const h = 30 + (0.5 + 0.5 * Math.sin(i * 0.7 + t * 1.2)) * 150 + (i % 5) * 8;
    x.fillStyle = i === bars - 1 ? C.gold : 'rgba(111,208,255,0.55)';
    x.fillRect(456 + i * 21.5, 390 - h, 14, h);
  }

  // alert feed
  panel(x, 32, 440, 820, 240, 'Response feed');
  const rows = [
    ['AUTO', C.green, 'Anomaly auto-remediated · db-cluster-01'],
    ['BLOCK', C.amber, 'Credential-stuffing burst blocked · edge-fw-02'],
    ['PATCH', C.cyan, 'Patch rollout 98% · endpoint fleet'],
    ['INFO', C.muted, 'Conditional access policy evaluated · 312 sessions'],
    ['AUTO', C.green, 'Isolated suspicious process · ws-114'],
  ];
  const off = Math.floor(t * 0.6) % rows.length;
  for (let i = 0; i < 4; i++) {
    const [tag, col, txt] = rows[(i + off) % rows.length];
    const y = 500 + i * 44;
    rr(x, 52, y - 22, 80, 30, 8);
    x.fillStyle = col + '33'; x.fill();
    x.fillStyle = col; x.font = `600 14px ${MONO}`; x.fillText(tag, 62, y - 2);
    x.fillStyle = C.text; x.font = `500 19px ${SANS}`; x.fillText(txt, 150, y);
  }
  kpi(x, 872, 440, 376, 112, 'Mean time to detect', '< 15 min', C.gold);
  kpi(x, 872, 568, 376, 112, 'Missed critical alerts', '0', C.green);
}

function drawBoot(x, t, k) {
  x.fillStyle = '#04051a';
  x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 520);
  g.addColorStop(0, 'rgba(40,50,140,0.55)'); g.addColorStop(1, 'rgba(4,5,26,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  logoMark(x, W / 2, H / 2 - 40, 150, Math.min(1, k * 2));
  x.fillStyle = C.text; x.textAlign = 'center';
  x.font = `700 34px ${SANS}`;
  x.fillText('IGG TECHNOLOGY', W / 2, H / 2 + 120);
  x.fillStyle = C.muted; x.font = `500 16px ${MONO}`;
  x.fillText('INITIALISING INTELLIGENCE LAYER', W / 2, H / 2 + 156);
  x.textAlign = 'left';
  x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(W / 2 - 200, H / 2 + 186, 400, 4);
  x.fillStyle = C.gold; x.fillRect(W / 2 - 200, H / 2 + 186, 400 * k, 4);
}

const SCALE = 0.8; // draw in a 1280x720 design space, upload at 1024x576

export class Screen {
  constructor(kind, renderer) {
    this.kind = kind;
    this.canvas = document.createElement('canvas');
    this.canvas.width = W * SCALE; this.canvas.height = H * SCALE;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.last = -1;
    this.lastState = '';
    this.ctx.fillStyle = '#000'; this.ctx.fillRect(0, 0, W, H);
  }

  // boot: 0..1 progress through the boot animation
  update(time, boot) {
    const state = boot <= 0 ? 'off' : boot < 0.55 ? 'boot' : 'dash';
    const interval = state === 'dash' ? 1 / 10 : 1 / 30;
    if (state === 'off' && this.lastState === 'off') return;
    if (state === this.lastState && time - this.last < interval && state !== 'boot') return;
    this.last = time; this.lastState = state;
    const x = this.ctx;
    if (state === 'off') { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
    else if (state === 'boot') drawBoot(x, time, Math.min(1, boot / 0.5));
    else {
      this.kind === 'noc' ? drawNOC(x, time) : drawSOC(x, time);
      // fade-in overlay from boot to dashboard
      const f = 1 - Math.min(1, (boot - 0.55) / 0.2);
      if (f > 0) { x.fillStyle = `rgba(4,5,26,${f})`; x.fillRect(0, 0, W, H); }
    }
    this.texture.needsUpdate = true;
  }
}
