import { DETAIL, SCENES, SITES, clamp, inOut, lerp, range, smooth } from './plan.js';
import { allScene, costScene, fieldScene, salesScene, signinsScene, sitesScene } from './scenes.js';

/*
 * Runs the charts in the opening story. Every mark is a thin bar on one plain 2D canvas; each chart (scenes.js) gives
 * every mark a place, a size and a colour, and scrolling blends from one chart to the next. The words on the charts
 * are HTML (components/Charts.tsx), so they stay sharp; this file only moves them into place.
 */

const ROWS = SITES.length;
// building a colour for every mark in every frame would be slow, so each one is kept once made
const made = new Map();
const css = (r, g, b) => {
  const key = ((r >> 1) << 14) | ((g >> 1) << 7) | (b >> 1);
  let c = made.get(key);
  if (!c) made.set(key, (c = `rgb(${r | 0},${g | 0},${b | 0})`));
  return c;
};

export class Charts {
  constructor(stage, still) {
    this.stage = stage;
    this.still = still;
    this.canvas = stage.querySelector('.p3-chart__canvas');
    this.g = this.canvas.getContext('2d');
    this.area = stage.querySelector('.p3-chart__area');
    this.hero = stage.querySelector('.p3-flow__hero');
    this.chapters = [...stage.querySelectorAll('.p3-flow__chapter')];
    this.days = stage.querySelector('.p3-chart__days');
    // the words of each chart, by name
    this.sets = SCENES.map((s) => {
      const el = stage.querySelector(`[data-set="${s.id}"]`), by = new Map();
      el?.querySelectorAll('[data-k]').forEach((e) => by.set(e.dataset.k, e));
      const label = (k, x, y, dim, text) => {
        const e = by.get(k);
        if (!e) return;
        e.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        if (dim !== undefined) label.dim(k, dim, text);
      };
      label.dim = (k, dim, text) => {
        const e = by.get(k);
        if (!e) return;
        const v = dim.toFixed(2);
        if (e.dim !== v) { e.dim = v; e.style.setProperty('--dim', v); }
        if (text !== undefined && e.textContent !== text) e.textContent = text;
      };
      label.say = (k, text, tone) => { const e = by.get(k); if (e) { e.textContent = text; e.dataset.tone = tone; } };
      return { el, label, on: -1 };
    });
    this.live = { pointer: { x: -999, y: -999, on: 0, to: 0 }, intro: still ? 1 : 0 };
    this.started = false;
    this.a = {}; this.b = {};
    this.resize();
  }

  start() { this.started = true; }

  /** x and y from -1 to 1, as the pointer moves over the page */
  setPointer(x, y) {
    if (this.still || this.phone) return;
    const p = this.live.pointer;
    p.x = ((x + 1) / 2) * this.W;
    p.y = ((1 - y) / 2) * this.H;
    p.to = 1;
  }

  /* ---------- where everything goes; only worked out again when the size changes ---------- */
  resize() {
    const { stage, area, hero, live, still } = this;
    const W = (this.W = stage.clientWidth), H = (this.H = stage.clientHeight);
    const dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, 2.5));
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    const phone = (this.phone = W <= 900 && W / H <= 1.1), small = phone || H < 520; // same tests as charts.css
    const snap = (v) => Math.round(v * dpr) / dpr; // to whole pixels, so every mark is equally sharp
    const narrow = phone && W < 600, { days, step } = narrow ? DETAIL.phone : DETAIL.wide;
    const N = (this.N = days * ROWS);
    this.days.textContent = days;

    // the headline where it rests, for the field to keep clear of
    const left = hero.offsetLeft, heroTop = hero.offsetTop;
    const keep = [...hero.querySelectorAll('.p3-flow__line > span, :scope > p, .p3-flow__actions')].map((e) => {
      const box = e.closest('.p3-flow__line') || e;
      return { y0: heroTop + box.offsetTop - 14, y1: heroTop + box.offsetTop + box.offsetHeight + 6, x1: left + (e.matches('.p3-flow__actions') ? e.lastElementChild.offsetLeft + e.lastElementChild.offsetWidth : e.offsetWidth) };
    });

    // the space for the charts; whole pixels rarely fill it exactly, so beside the copy a chart closes up against the
    // page's margin, and on phones it keeps the full width, in line with the copy below
    const space = area.offsetWidth, ay = area.offsetTop;
    const ah = phone ? Math.min(...this.chapters.map((c) => c.offsetTop)) - ay - 14 : area.offsetHeight;
    const names = small ? 78 : 98, nums = small ? 50 : 64, pitch = Math.floor(((space - names - nums) / days) * dpr) / dpr;
    const aw = phone ? space : names + pitch * days + nums, ax = area.offsetLeft + space - aw;

    const height = small ? ah : clamp(aw * 0.82, Math.min(ah, 400), Math.min(ah, 520)), top = ay + (ah - height) / 2, gutter = small ? 24 : 34;
    const key = small ? 18 : 27, head = small ? 40 : 70, foot = small ? 4 : 9, base = snap(top + height - (small ? 19 : 30));
    const plot = { left: phone ? ax : undefined, right: ax + aw, wide: aw - gutter, top, height, key, foot, gutter, base, high: base - top - head };
    const space2 = { W, H, N, phone, narrow, small, snap, dpr, days, step, pitch, nums, ax, aw, ay, ah, plot, keep, heroTop, live, still };
    this.scenes = [fieldScene, sitesScene, signinsScene, costScene, salesScene, allScene].map((make) => make(space2));
    this.scenes.forEach((s, i) => s.labels?.forEach((l) => this.sets[i].label(...l)));

    // the order marks set off in: from the left, and from the top
    this.wait = Float32Array.from({ length: N }, (_, i) => (((i / ROWS) | 0) / days) * 0.72 + ((i % ROWS) / (ROWS - 1)) * 0.28);
    this.spareWait = this.scenes[0].spare.map((b) => clamp(b.day / days) * 0.72 + (b.r / (ROWS - 1)) * 0.28);
  }

  /* ---------- every frame ---------- */
  update(u, time, dt) {
    const { g, dpr, live, scenes, a, b, N, wait } = this;
    if (this.started && live.intro < 1) live.intro = Math.min(1, live.intro + dt / 1.9);
    live.pointer.on += (live.pointer.to - live.pointer.on) * (1 - Math.exp(-dt * 4));
    const t = this.still ? 3 : time;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, this.W, this.H);

    // which chart the marks are in, or on their way to
    let s = 0;
    while (s < SCENES.length - 1 && u > SCENES[s + 1].move[0]) s += 1;
    const to = scenes[s], from = scenes[s - 1], m = s ? range(u, SCENES[s].move) : 1;

    const on = SCENES.map((c) => (c.show ? smooth(range(u, c.show)) * (1 - smooth(range(u, c.hide))) : 0));
    on.forEach((o, i) => {
      const set = this.sets[i];
      if (set.el && o !== set.on) { set.on = o; set.el.style.opacity = o.toFixed(3); set.el.style.visibility = o > 0 ? 'visible' : 'hidden'; }
      if (o > 0) { g.globalAlpha = o; scenes[i].under?.(g, u, o, t); }
    });

    if (s === 1 && m < 1) this.spares(m, u, t);
    for (let i = 0; i < N; i++) {
      const k = m >= 1 ? 1 : inOut(clamp(m * 1.75 - wait[i] * 0.75));
      let q = a;
      if (k >= 1) to.at(i, u, t, a);
      else {
        from.at(i, u, t, a);
        if (k > 0) {
          to.at(i, u, t, b);
          for (const f in b) a[f] = lerp(a[f], b[f], k);
        }
      }
      if (q.o < 0.01 || q.h < 0.3) continue;
      g.globalAlpha = q.o;
      g.fillStyle = css(q.R, q.G, q.B);
      g.fillRect(q.x, q.y - q.h / 2, q.w, q.h);
    }
    if (s === 0) this.spares(0, u, t);

    on.forEach((o, i) => {
      if (o <= 0) return;
      g.globalAlpha = o;
      scenes[i].over?.(g, u, o, t);
      scenes[i].words?.(u, this.sets[i].label);
    });
    g.globalAlpha = 1;
  }

  /** the field has more marks than the charts need; the rest fade out on their way to the first one */
  spares(m, u, t) {
    const { g, a, scenes: [field, sites], spareWait } = this;
    field.spare.forEach((b, i) => {
      const k = m <= 0 ? 0 : inOut(clamp(m * 1.75 - spareWait[i] * 0.75));
      if (k >= 1) return;
      field.draw(b, t, a);
      const o = a.o * (1 - k);
      if (o < 0.01 || a.h < 0.3) return;
      const h = lerp(a.h, sites.tall, k);
      g.globalAlpha = o;
      g.fillStyle = css(a.R, a.G, a.B);
      g.fillRect(lerp(a.x, sites.dayX(b.day), k), lerp(a.y, sites.rowY(b.r, u), k) - h / 2, lerp(a.w, sites.bar, k), h);
    });
  }

  dispose() { this.g.clearRect(0, 0, this.W, this.H); }
}
