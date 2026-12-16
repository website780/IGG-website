import { EVENTS, STARTS, T, clamp, inOut, lerp, range, smooth } from './plan.js';

/*
 * Draws the flow on one plain 2D canvas and puts the HTML words around it in place. Each service is a bundle of fine
 * lines with short signals running along them; scrolling decides the shape, time only moves the signals.
 */

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PALE = hex('#ddcdf2'), MID = hex('#b792e2'), AMBER = hex('#d98a1f'), RED = hex('#c0343b'), STOPPED = hex('#e3a9ad');
const INK = '#321644';
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
const bell = (v, at, w) => Math.exp(-(((v - at) / w) ** 2));

const STEPS = 36; // points along half a line
const GROUPS = 5; // signals run in this many different rhythms
const BREAK = 0.42; // where on its way to the layer the line breaks

export class Stream {
  constructor(root, still) {
    this.root = root;
    this.still = still;
    this.canvas = root.querySelector('canvas');
    this.g = this.canvas.getContext('2d');
    const all = (s) => [...root.querySelectorAll(s)];
    this.el = { area: root.querySelector('.p3-stream__area'), services: all('.p3-stream__service'), results: all('.p3-stream__result'), layer: root.querySelector('.p3-stream__layer'), event: root.querySelector('.p3-stream__event'), example: root.querySelector('.p3-stream__example') };
    this.resize();
  }

  resize() {
    const { root, el } = this, W = (this.W = root.clientWidth), H = (this.H = root.clientHeight), dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, 2));
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    const small = (this.small = (W <= 900 && W / H <= 1.1) || H < 520); // same tests as stream.css
    root.classList.toggle('is-small', small);
    const x = el.area.offsetLeft, w = el.area.offsetWidth, ah = el.area.offsetHeight, h = small ? ah : Math.min(ah, w * 0.84, 540), top = el.area.offsetTop + (ah - h) / 2;
    const head = small ? 20 : 34, foot = small ? 20 : 8, row = (h - head - foot) / 4;
    const thick = clamp((h - head - foot - 90) / 4, 12, 36), n = (this.n = small ? (thick < 28 ? 8 : 12) : 20), gap = small ? thick / n : Math.min(3.3, (row - 40) / n);
    // beside the bundles on wide screens, above them on small ones
    const left = small ? 0 : Math.max(...el.services.map((e) => e.offsetWidth)) + 16, right = small ? 0 : Math.max(...el.results.map((e) => e.offsetWidth)) + 16;
    const barW = small ? 14 : 22, x0 = x + left, x3 = x + w - right, x1 = Math.round((x0 + x3 - barW) / 2), x2 = x1 + barW;
    // small: names over the upper two bundles and under the lower two, so no line crosses a name
    const edge = (gap * n) / 2, mid = top + head + (h - head - foot) / 2, near = edge + 5, far = Math.min(mid - top - head - edge - 18, near + 92);
    const rows = small ? [mid - far, mid - near, mid + near, mid + far] : [0, 1, 2, 3].map((i) => top + head + (i + 0.5) * row);
    const slot = gap * 0.72, seg = slot * n + 10;
    const bend = clamp((near + edge + 22 + 0.36 * gap * n) / far, 0.78, 1); // how far the outer two may lean in before they reach the next name
    const inner = small ? rows.map((y) => mid + (y - mid) * bend) : rows.map((_, i) => mid + (i - 1.5) * seg);
    this.s = { x, x0, x1, x2, x3, rows, gap, slot, mid, inner, half: inner[3] - mid + (slot * n) / 2 + 6, line: small ? 1.1 : 1.3, top, h };

    const put = (e, px, py) => { e.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`; };
    rows.forEach((y, i) => {
      const at = !small ? y : i < 2 ? y - edge - 17 : y + edge + (i === 2 ? 7 : 3);
      put(el.services[i], x, at);
      put(el.results[i], small ? x3 : x3 + 16, at);
    });
    this.s.name = small ? top + 15 : rows[0] + 4; // in the open space above the layer
    put(el.layer, (x1 + x2) / 2, this.s.name);
    put(el.example, x + w, small ? top + h : top);
    this.put = put;
    this.shown = undefined;
  }

  /** how much each service is the one being told about: 1 in its own part, and all four at the start and the end */
  focus(u) {
    const during = (c) => smooth(range(u, [STARTS[c] - 0.04, STARTS[c] + 0.12])) * (1 - smooth(range(u, [STARTS[c + 1] - 0.04, STARTS[c + 1] + 0.12])));
    const d = [during(1), during(2), during(3)], sum = d[0] + d[1] + d[2];
    return [0, 1, 2, 3].map((s) => clamp(1 - sum + (d[s] ?? 0)));
  }

  update(u, time) {
    const { g, dpr, n, still } = this, { x0, x1, x2, x3, rows, gap, slot, mid, inner, half, line } = this.s;
    const t = still ? 2 : time, c = (n - 1) / 2;
    const join = inOut(range(u, T.join)), out = smooth(range(u, T.out)), focus = this.focus(u);
    const broken = smooth(range(u, T.fault)) * (1 - smooth(range(u, T.repair)));
    const swell = smooth(range(u, T.swell)) * (1 - smooth(range(u, T.trim))), trim = smooth(range(u, T.trim));
    const threat = inOut(range(u, T.threat)), stopped = smooth(range(u, T.stopped));
    const hurt = (j) => Math.abs(j - c) < n * 0.2, spare = (j) => Math.abs(j - c) > n * 0.31, bad = (j) => Math.abs(j - c) < n * 0.13;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, this.W, this.H);
    g.lineJoin = 'round';
    const ease = (k) => k * k * k * (k * (k * 6 - 15) + 10);

    /** adds one line to the path, from a to b along one side of the layer (0 to 1) */
    const trace = (s, j, side, a = 0, b = 1) => {
      const q = j - c, wide = s === 2 ? 1 + (this.small ? 0.25 : 0.5) * swell : 1, outer = rows[s] + q * gap * wide, meet = inner[s] + q * slot;
      const from = Math.floor(a * STEPS), to = Math.ceil(b * STEPS);
      for (let i = from; i <= to; i++) {
        const k = clamp(i / STEPS, a, b);
        let x, y;
        if (side === 0) {
          x = lerp(x0, x1, k); y = lerp(outer, lerp(outer, meet, join), ease(k));
          if (s === 0 && broken > 0) y += Math.sign(q) * broken * bell(k, BREAK, 0.13) * (hurt(j) ? 0 : gap * 2.6); // the others make room
        } else { x = lerp(x2, x3, k); y = lerp(meet, outer, ease(k)); }
        if (i === from) g.moveTo(x, y); else g.lineTo(x, y);
      }
    };

    for (let s = 0; s < 4; s++) for (const side of [0, 1]) {
      const reach = side ? out : 1;
      if (reach <= 0) continue;
      const on = focus[s], color = mix(PALE, MID, on);
      const special = (j) => (s === 0 && side === 0 && broken > 0 && hurt(j)) || (s === 2 && (swell > 0 || trim > 0) && spare(j));
      g.setLineDash([]);
      g.lineWidth = line;
      g.globalAlpha = 1;
      g.strokeStyle = color;
      g.beginPath();
      for (let j = 0; j < n; j++) if (!special(j)) trace(s, j, side, 0, reach);
      g.stroke();

      if (s === 0 && side === 0 && broken > 0) {
        const open = broken * 0.1;
        g.strokeStyle = mix(MID, AMBER, broken);
        g.beginPath();
        for (let j = 0; j < n; j++) if (hurt(j)) { const ragged = open * (0.75 + 0.45 * Math.abs(Math.sin(j * 5.1))); trace(s, j, side, 0, BREAK - ragged); trace(s, j, side, BREAK + ragged, 1); }
        g.stroke();
      }
      if (s === 2 && (swell > 0 || trim > 0) && trim < 1) { // what nobody needs
        g.globalAlpha = 1 - trim;
        g.strokeStyle = mix(MID, AMBER, smooth(range(u, T.swell)));
        g.beginPath();
        for (let j = 0; j < n; j++) if (spare(j)) trace(s, j, side, 0, reach);
        g.stroke();
      }

      // signals running along the lines
      if (on > 0.02) {
        const length = (x1 - x0) * 1.15, dash = length * 0.11, space = length * 0.62;
        g.strokeStyle = '#8f4fcb';
        g.lineWidth = line + 0.5;
        g.globalAlpha = on;
        for (let r = 0; r < GROUPS; r++) {
          g.setLineDash([dash, space + r * 9]);
          g.lineDashOffset = -(t * (46 + r * 5) + r * 137 + s * 61 + side * 90);
          g.beginPath();
          for (let j = 0; j < n; j++) if ((j * 3) % GROUPS === r && !special(j) && !(s === 1 && side === 0 && threat > 0 && bad(j))) trace(s, j, side, 0, reach);
          g.stroke();
        }
      }

      if (s === 1 && side === 0 && threat > 0) { // the threat, as far as the layer and no further
        const gone = 1 - smooth(range(u, [STARTS[3] - 0.04, STARTS[3] + 0.14]));
        if (gone > 0) {
          g.setLineDash([]);
          g.globalAlpha = gone;
          g.lineWidth = line + lerp(0.9, 0, stopped);
          g.strokeStyle = mix(RED, STOPPED, stopped);
          g.beginPath();
          for (let j = 0; j < n; j++) if (bad(j)) trace(s, j, side, 0, clamp(threat * 1.12 - 0.12 * Math.abs(Math.sin(j * 3.7)), 0.002, 1));
          g.stroke();
        }
      }
    }
    g.setLineDash([]);

    // the layer itself; the part that is at work shows brighter
    if (join > 0) {
      const tall = half * smooth(range(join, [0, 0.8]));
      g.globalAlpha = 1;
      g.fillStyle = INK;
      g.fillRect(x1, mid - tall, x2 - x1, tall * 2);
      const reach = mid - half - this.s.name - 5; // a thin line up to its name
      if (reach > 4) { g.globalAlpha = 0.45 * smooth(range(join, [0.5, 1])); g.fillRect((x1 + x2) / 2 - 0.5, mid - half - reach, 1, reach); }
      const all = focus.every((f) => f > 0.98);
      if (!all) focus.forEach((f, s) => {
        g.globalAlpha = f * (1 - Math.min(...focus));
        g.fillStyle = '#a566e0';
        g.fillRect(x1, inner[s] - (slot * n) / 2 - 1, x2 - x1, slot * n + 2);
      });
    }
    g.globalAlpha = 1;
    this.words(u, focus, join, out);
  }

  words(u, focus, join, out) {
    const { el, put, small } = this, { x, x1, x2, rows, top, h } = this.s;
    const dim = (e, v) => { const o = v.toFixed(2); if (e.o !== o) { e.o = o; e.style.setProperty('--o', o); } };
    const arrive = smooth(range(out, [0.6, 1]));
    focus.forEach((f, i) => {
      dim(el.services[i], 0.5 + 0.5 * f);
      dim(el.results[i], (0.5 + 0.5 * f) * arrive);
      const hit = smooth(clamp(range(u, T.target) * 1.6 - i * 0.2));
      const v = hit.toFixed(3);
      if (el.results[i].hit !== v) { el.results[i].hit = v; el.results[i].style.setProperty('--hit', v); }
    });
    dim(el.layer, smooth(range(join, [0.5, 1])));
    dim(el.example, smooth(range(u, T.target)));

    const i = EVENTS.findIndex((e) => u > e.from[0] && u < e.until + 0.1 && (small || !e.small)), e = EVENTS[i];
    if (!e) { dim(el.event, 0); this.shown = undefined; return; }
    const after = u > (e.turn[0] + e.turn[1]) / 2, key = i * 2 + +after;
    if (key !== this.shown) {
      this.shown = key;
      const [text, tone] = after ? e.after : e.before;
      el.event.textContent = text;
      el.event.dataset.tone = tone;
      if (small) put(el.event, (x1 + x2) / 2, top + h - 17);
      else put(el.event, x, rows[e.row] + 12); // under the name of its service
    }
    dim(el.event, smooth(range(u, [e.from[1] - 0.08, e.from[1]])) * (1 - smooth(range(u, [e.until - 0.08, e.until + 0.04]))));
  }
}
