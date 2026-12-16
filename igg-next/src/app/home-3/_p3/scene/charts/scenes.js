/*
 * The charts themselves. Each function below takes the space and the number of marks, works out where everything goes,
 * and returns one chart:
 *   at(i, u, t, out)   place, size and colour of mark i at scroll position u; y is the middle of the mark
 *   under / over       lines and shapes drawn behind or in front of the marks
 *   labels             fixed places for the words, by their data-k in components/Charts.tsx
 *   words(u, label)    what changes in the words while scrolling
 *
 * Marks are numbered from left to right in every chart, so they sweep across in order from one chart to the next.
 */
import {
  ACTUAL_UNTIL, ATTACK, COST, COST_GRID, DAY, FAULTY, HOURS, MONTHS, NIGHT, SALES_GRID, SALES_TOP, SAVED, SCENES, SIGNIN_GRID, SIGNIN_TOP, SITES, T,
  actual, availability, clamp, clockAt, faultDay, inOut, lerp, range, sales, share, smooth, spread,
} from './plan.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PALE = hex('#ddcdf2'), PURPLE = hex('#8f4fcb'), AMBER = hex('#d98a1f'), RED = hex('#c0343b'), STOPPED = hex('#e3a9ad');
const INK = '#321644', GRID = 'rgba(50, 22, 68, 0.1)', AXIS = 'rgba(50, 22, 68, 0.28)';
const LINE = { R: PURPLE[0], G: PURPLE[1], B: PURPLE[2] };
const FULL = 0.74; // how deep the purple of an ordinary mark is

const tint = (out, a, b, k) => {
  const q = clamp(k);
  out.R = lerp(a[0], b[0], q); out.G = lerp(a[1], b[1], q); out.B = lerp(a[2], b[2], q);
};
const toward = (out, c, k) => { out.R = lerp(out.R, c[0], k); out.G = lerp(out.G, c[1], k); out.B = lerp(out.B, c[2], k); };
const css = (o) => `rgb(${o.R | 0},${o.G | 0},${o.B | 0})`;
/** a smooth line through value(year), from one year to another */
const trace = (g, value, from, to, xAt, yOf) => {
  g.beginPath();
  for (let y = from; y < to; y += 0.012) g.lineTo(xAt(y), yOf(value(y)));
  g.lineTo(xAt(to), yOf(value(to)));
  g.stroke();
};
const hair = (g, x0, x1, y, dpr, color) => { g.fillStyle = color; g.fillRect(x0, Math.round(y * dpr) / dpr, x1 - x0, 1); };

/** the title, the note on the right and the key under them; on phones in line with the copy below */
const head = ({ left, right, top, key }, x) => [['title', left ?? x, top], ['example', right, top], ['key', left ?? x, top + key]];

/* ---------- behind the headline: a calm field of marks ---------- */

// 0 pale and short, 1 deep and tall
const wave = (c, r, t) => Math.min(1, Math.abs(Math.sin(c * 0.062 + r * 0.72 + t * 0.34) * Math.sin(c * 0.027 - r * 0.5 + t * 0.17) + 0.3 * Math.sin(c * 0.14 - t * 0.24 + r)) * 1.1);

/** live: { pointer, intro } as Charts.js keeps them */
export function fieldScene({ W, H, phone, snap, days, keep, heroTop, live }) {
  const ROWS = SITES.length;
  const cols = Math.max(days + 4, Math.ceil(W / (phone ? 7 : clamp(W / 160, 8, 12)))), gap = W / cols;
  const y0 = phone ? 104 : Math.max(96, H * 0.16), y1 = phone ? heroTop - 44 : H - Math.max(64, H * 0.11);
  const rowGap = (y1 - y0) / (ROWS - 1), tall = Math.min(46, rowGap * 0.56), thin = Math.max(1.5, snap(gap * 0.32));
  const columnOf = new Map(); // which column of the field becomes which day
  for (let d = 0; d < days; d++) columnOf.set(Math.round(((d + 0.5) * cols) / days - 0.5), d);

  const marks = new Array(days * ROWS), spare = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < ROWS; r++) {
    const x = snap((c + 0.5) * gap - thin / 2), y = y0 + r * rowGap, d = columnOf.get(c);
    let o = 1; // clear of the headline
    for (const k of keep) if (y > k.y0 - tall / 2 && y < k.y1 + tall / 2) o = Math.min(o, smooth(clamp((x - k.x1 - 26) / (W * 0.1))));
    const m = { c, r, x, y, o };
    if (d === undefined) spare.push({ ...m, day: (c * days) / cols - 0.5 }); else marks[d * ROWS + r] = m;
  }

  const draw = (b, t, out) => {
    let v = wave(b.c * (160 / cols), b.r, t);
    const p = live.pointer;
    if (p.on > 0.01) { const dx = (b.x - p.x) / 120, dy = (b.y - p.y) / 90; v = Math.min(1, v + p.on * 0.6 * Math.exp(-dx * dx - dy * dy)); }
    // at first the field draws itself from left to right
    const on = live.intro >= 1 ? 1 : smooth(clamp(live.intro * 1.6 - (b.c / cols) * 0.6));
    out.x = b.x; out.y = b.y; out.w = thin; out.h = tall * (0.5 + 0.5 * v) * on; out.o = b.o * on * (0.5 + 0.5 * v);
    tint(out, PALE, PURPLE, v);
  };
  return { at: (i, u, t, out) => draw(marks[i], t, out), spare, draw };
}

/* ---------- Managed IT: availability by site, and the night of the fault ---------- */

export function sitesScene({ ax, aw, ay, ah, small, snap, dpr, days, step, pitch, nums }) {
  const ROWS = SITES.length, head = small ? 26 : 40, detail = clamp(ah * 0.27, small ? 80 : 86, 136), pitchY = Math.min(46, (ah - head - detail) / ROWS);
  const x0 = snap(ax + aw - nums - pitch * days), bar = Math.max(1 / dpr, snap(pitch * 0.62)), tall = snap(pitchY * 0.58);
  const day = faultDay(days), faultX = x0 + day * pitch;
  const count = NIGHT.end / step, np = Math.floor((aw / count) * dpr) / dpr, nx = snap(ax + aw - np * count), nBar = Math.max(1 / dpr, snap(np * 0.62));
  const nTall = snap(detail - (small ? 50 : 66)), lead = small ? 26 : 34;

  const openAt = (u) => inOut(range(u, T.open)) * (1 - inOut(range(u, T.close)));
  /** middle of a site's row; rows under the one that opens move down to make room */
  const rowY = (r, open) => ay + (ah - head - pitchY * ROWS - detail * open) / 2 + head + (r + 0.5) * pitchY + (r > FAULTY ? detail * open : 0);
  const tmp = {};
  let opened = -1, back;

  return {
    dayX: (d) => x0 + Math.round(d) * pitch, rowY: (r, u) => rowY(r, openAt(u)), bar, tall,
    at(i, u, t, out) {
      const r = i % ROWS, d = (i / ROWS) | 0, open = openAt(u);
      out.x = x0 + d * pitch; out.y = rowY(r, open); out.w = bar; out.h = tall;
      out.o = r === FAULTY ? 1 : 1 - 0.5 * open; // the open row is the one to read
      tint(out, PALE, PURPLE, FULL);
      if (r === FAULTY && d === day) { const hit = smooth(range(u, T.fault)); toward(out, AMBER, hit); out.h += 6 * hit; out.w += (1.5 / dpr) * hit; }
    },
    // the night of the fault, unfolded from its day
    over(g, u) {
      const open = openAt(u);
      if (open <= 0) return;
      const from = rowY(FAULTY, open) + tall / 2 + 5, top = rowY(FAULTY, open) + pitchY / 2 + lead, now = clockAt(u), end = nx + np * count;
      g.globalAlpha = 0.5 * smooth(range(open, [0.35, 1]));
      g.fillStyle = '#e7dbf6';
      g.beginPath();
      g.moveTo(faultX - 1, from); g.lineTo(faultX + bar + 1, from); g.lineTo(lerp(faultX, end, open) + 6, top - 8); g.lineTo(lerp(faultX, nx, open) - 6, top - 8);
      g.fill();
      for (let i = 0; i < count; i++) {
        const at = i * step, x = lerp(faultX, nx + i * np, open), lost = at >= NIGHT.down && at < NIGHT.up;
        const seen = clamp((now - at) / step), full = nTall * open, h = lost ? lerp(full, full * 0.3, seen) : full;
        g.globalAlpha = smooth(range(open, [0.1, 0.6])) * (lost ? 1 : lerp(0.75, 1, seen));
        tint(tmp, PALE, PURPLE, lerp(0.1, FULL, seen));
        if (lost) toward(tmp, AMBER, seen);
        g.fillStyle = css(tmp);
        g.fillRect(x, top + full - h, nBar, h);
      }
      // the moment being played
      const run = Math.min(smooth(range(u, [T.night[0], T.night[0] + 0.05])), 1 - smooth(range(u, [T.night[3] - 0.04, T.night[3]])));
      if (run > 0) { g.globalAlpha = run; g.fillStyle = INK; g.fillRect(nx + (now / step) * np - 0.75, top - 5, 1.5, nTall + 10); }
    },
    words(u, label) {
      const open = openAt(u);
      if (open !== opened) {
        opened = open;
        const top = rowY(0, open) - pitchY / 2 - head, strip = rowY(FAULTY, open) + pitchY / 2 + lead, seen = smooth(range(open, [0.7, 1]));
        label('title', ax, top); label('example', ax + aw, top);
        SITES.forEach((_, r) => {
          const y = rowY(r, open), dim = r === FAULTY ? 1 : 1 - 0.45 * open;
          label(`site-${r}`, ax, y, dim); label(`value-${r}`, ax + aw, y, dim, availability(r, days));
        });
        for (let h = 0; h < 5; h++) label(`night-${h}`, nx + (np * count * h) / 4, strip + nTall + 7, seen);
        label('status', nx + (NIGHT.down / step) * np, strip - 10);
      }
      const now = u >= T.night[2];
      if (now !== back) { back = now; label.say('status', now ? 'Working again at 02:50' : 'Link down at 02:10', now ? 'ok' : 'alert'); }
      label.dim('status', smooth(range(u, [T.night[1], T.night[1] + 0.06])) * smooth(range(open, [0.7, 1])));
    },
  };
}

/* ---------- Cybersecurity: sign-ins by hour ---------- */

export function signinsScene({ plot, narrow, snap, dpr, N }) {
  const { right, base, high, gutter, wide } = plot;
  const per = 7200 / N; // sign-ins in one mark
  const rise = Math.floor((high / (SIGNIN_TOP / per)) * dpr) / dpr, hour = Math.floor((wide / 24) * dpr) / dpr, x0 = right - hour * 24;
  const w = snap(hour - Math.max(2, hour * 0.18)), h = snap(rise - Math.max(1 / dpr, Math.min(2, rise * 0.36)));
  const extra = Math.round(ATTACK.signIns / per), normal = share(DAY, N - extra);
  const who = []; // [hour, level, number in the attack or -1]
  DAY.forEach((_, hr) => {
    for (let l = 0; l < normal[hr]; l++) who.push([hr, l, -1]);
    if (hr === ATTACK.hour) for (let l = 0; l < extra; l++) who.push([hr, normal[hr] + l, l]);
  });
  const sum = DAY.reduce((a, b) => a + b, 0), usual = DAY.map((v) => base - ((v / sum) * (N - extra) * 1.1 + 18 / per) * rise);
  const yOf = (v) => base - (v / per) * rise;
  const peak = base - (normal[ATTACK.hour] + extra) * rise;
  let stopped;

  return {
    at(i, u, t, out) {
      const [hr, l, a] = who[i];
      out.x = x0 + hr * hour; out.w = w; out.h = h; out.y = base - l * rise - h / 2 - 1; out.o = 1;
      if (a < 0 || u <= T.attack[0]) {
        tint(out, PALE, PURPLE, FULL);
        if (a >= 0) { out.o = 0; out.y = base - normal[hr] * rise; } // the attack waits, unseen, until its moment
        return;
      }
      out.o = clamp(smooth(range(u, T.attack)) * (extra + 6) - a);
      const stop = clamp(range(u, T.blocked) * 1.7 - (1 - a / extra) * 0.7); // from the top down
      tint(out, RED, STOPPED, stop);
      out.h = lerp(h, Math.max(1 / dpr, h * 0.4), stop);
    },
    under(g) { for (const v of SIGNIN_GRID) hair(g, x0 - 4, right, yOf(v), dpr, GRID); hair(g, x0 - 4, right, base, dpr, AXIS); },
    over(g) {
      g.strokeStyle = INK; g.lineWidth = 1.5; g.lineJoin = 'round';
      g.beginPath();
      usual.forEach((y, k) => { const x = x0 + k * hour - (hour - w) / 2; if (k) g.lineTo(x, y); else g.moveTo(x, y); g.lineTo(x + hour, y); });
      g.stroke();
    },
    labels: [
      ...head(plot, x0 - gutter),
      ...SIGNIN_GRID.map((v) => [`y-${v}`, x0 - 10, yOf(v)]), ...HOURS.map((v) => [`x-${v}`, x0 + v * hour, base + plot.foot]),
      ['status', x0 + (ATTACK.hour + 1) * hour + (narrow ? 4 : 8), peak - 2],
    ],
    words(u, label) {
      const now = u >= T.blocked[1] - 0.04;
      if (now !== stopped) { stopped = now; label.say('status', now ? `All ${ATTACK.signIns} blocked` : `${ATTACK.signIns} attempts at 03:00`, now ? 'ok' : 'bad'); }
      label.dim('status', smooth(range(u, [T.attack[1] - 0.06, T.attack[1]])));
    },
  };
}

/* ---------- Cloud: monthly cost ---------- */

export function costScene({ plot, narrow, snap, dpr, N }) {
  const { right, base, high, gutter, wide } = plot;
  const across = narrow ? 2 : 3, slots = N / 12, per = COST.top / slots, gap = 2; // thousands in one mark
  const month = Math.floor((wide / 12) * dpr) / dpr, x0 = right - month * 12 + (narrow ? 4 : 9);
  const w = snap((month - (narrow ? 5 : 11) - gap * (across - 1)) / across);
  const row = Math.floor(Math.min(high / (slots / across + 0.4), (w + gap) * (month < 40 ? 2.2 : 1.4)) * dpr) / dpr, h = row - gap;
  const yOf = (v) => base - (v / per / across) * row, left = x0 - 5;
  const all = (list) => list.map((v) => Math.round(v / per));
  const before = all(COST.before), paid = all(COST.paid), used = all(COST.used);

  return {
    at(i, u, t, out) {
      const m = (i / slots) | 0, j = i % slots, c = (j / (slots / across)) | 0, r = j % (slots / across), n = r * across + c;
      out.x = x0 + m * month + c * (w + gap); out.w = w; out.h = h; out.y = base - r * row - h / 2 - 1;
      out.o = n < before[m] ? 1 : 0;
      tint(out, PALE, PURPLE, 0.92);
      if (n < used[m]) return;
      const found = smooth(clamp(range(u, T.unused) * 1.6 - (m / 12) * 0.6));
      toward(out, PALE, found);
      if (n < paid[m] || m < COST.from) return;
      const off = smooth(clamp(range(u, T.off) * 2 - ((m - COST.from) / 5) * 0.7 - (1 - n / slots) * 0.3)); // later months after earlier ones
      out.o *= 1 - off; out.h = h * (1 - 0.7 * off);
    },
    under(g) { for (const v of COST_GRID) hair(g, left, right, yOf(v), dpr, GRID); hair(g, left, right, base, dpr, AXIS); },
    // what the bill would have been
    over(g, u, on) {
      g.globalAlpha = on * smooth(range(u, [T.off[0] + 0.1, T.off[1]]));
      g.fillStyle = INK;
      g.fillRect(x0 + COST.from * month, yOf(COST.top) - 3, month * 6 - (narrow ? 4 : 9), 1.5);
    },
    labels: [
      ...head(plot, left - gutter + 6),
      ...COST_GRID.map((v) => [`y-${v}`, left - 6, yOf(v)]),
      ...MONTHS.map((_, m) => [`x-${m}`, x0 + m * month + (w * across + gap * (across - 1)) / 2, base + plot.foot]),
      ['status', right - (narrow ? 1 : 2), yOf(COST.top) + (narrow ? 7 : 12)],
    ],
    words(u, label) {
      label.dim('key-unused', smooth(range(u, T.unused)));
      label.dim('key-before', smooth(range(u, [T.off[0] + 0.1, T.off[1]])));
      const text = month < 40 ? `${SAVED} lower` : `${SAVED} lower by December`; // the long one needs room beside the taller bars
      label.dim('status', smooth(range(u, [T.off[1] - 0.04, T.off[1] + 0.06])), text);
    },
  };
}

/* ---------- AI & Data: sales, and what to expect ---------- */

export function salesScene({ plot, small, snap, dpr, N }) {
  const { right, base, high, gutter, wide } = plot;
  const EACH = 8, cols = N / EACH, past = (cols * 2) / 3; // records in one column
  const pitch = Math.floor((wide / cols) * dpr) / dpr, x0 = right - pitch * cols, w = Math.max(1 / dpr, snap(pitch * 0.66));
  const yOf = (v) => base - (v / SALES_TOP) * high, yearAt = (c) => ((c + 0.5) / cols) * 3, xAt = (year) => x0 + (year / 3) * pitch * cols;
  const thick = small ? 2.5 : 3.5, unit = high / SALES_TOP;
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const stray = Array.from({ length: N }, () => { const a = rnd() + rnd() - 1; return { a, v: 0.1 + rnd() * 0.75 }; });
  const now = (u) => lerp(2, ACTUAL_UNTIL, range(u, T.actual));

  return {
    at(i, u, t, out) {
      const c = (i / EACH) | 0, b = i % EACH, year = yearAt(c), y = yOf(sales(year)), off = 3.5 - b;
      out.x = x0 + c * pitch; out.w = w;
      if (c < past) {
        const k = inOut(clamp(range(u, T.clean) * 1.6 - (c / past) * 0.6)), s = stray[i];
        out.y = lerp(y + s.a * (s.a > 0 ? base - 12 - y : Math.min(high * 0.55, y - base + high - 6)), y, k);
        out.h = lerp(small ? 4 : 5, thick - 0.5, k);
        out.o = 1 - smooth(range(u, [T.clean[1], T.clean[1] + 0.08])); // the line has taken over
        tint(out, PALE, PURPLE, lerp(s.v, 1, k));
        return;
      }
      const k = smooth(clamp(range(u, T.forecast) * 1.7 - ((c - past) / (cols - past)) * 0.7)), each = ((spread(year) * unit * 2) / EACH) * k;
      out.y = y + off * each; out.h = Math.max(1.5, each - 1); out.o = k;
      tint(out, PURPLE, PALE, 0.35 + (Math.abs(off) / 3.5) * 0.6); // likely values deeper than unlikely ones
    },
    under(g, u, on) {
      for (const v of SALES_GRID) hair(g, x0 - 4, right, yOf(v), dpr, GRID);
      const k = smooth(range(u, [T.clean[1] - 0.1, T.clean[1] + 0.08]));
      if (k > 0) {
        g.globalAlpha = on * k * 0.55;
        g.fillStyle = '#e7dbf6';
        g.beginPath(); g.moveTo(x0, base);
        for (let y = 0; y <= 2; y += 0.02) g.lineTo(xAt(y), yOf(sales(y)));
        g.lineTo(xAt(2), base); g.fill();
        g.globalAlpha = on;
      }
      hair(g, x0 - 4, right, base, dpr, AXIS);
    },
    over(g, u, on) {
      const to = now(u), k = smooth(range(u, [T.clean[1] - 0.06, T.clean[1] + 0.06]));
      g.globalAlpha = on * k * 0.55; g.fillStyle = INK;
      g.fillRect(xAt(to) - 0.5, base - high + (small ? 12 : 16), 1, high - (small ? 12 : 16));
      g.lineJoin = g.lineCap = 'round';
      g.globalAlpha = on * k; g.strokeStyle = css(LINE); g.lineWidth = thick;
      trace(g, sales, 0.01, 2, xAt, yOf);
      if (to <= 2) return;
      g.globalAlpha = on; g.strokeStyle = INK; g.lineWidth = small ? 2 : 2.5;
      trace(g, actual, 2, to, xAt, yOf);
    },
    labels: [
      ...head(plot, x0 - gutter),
      ...SALES_GRID.map((v) => [`y-${v}`, x0 - 10, yOf(v)]), ...[0, 1, 2].map((v) => [`x-${v}`, xAt(v + 0.5), base + plot.foot]),
    ],
    words(u, label) {
      label('today', xAt(now(u)), base - high + (small ? 10 : 12), smooth(range(u, [T.clean[1] - 0.06, T.clean[1] + 0.06])));
      label.dim('key-range', smooth(range(u, T.forecast)));
      label.dim('key-actual', smooth(range(u, [T.actual[0], T.actual[0] + 0.08])));
    },
  };
}

/* ---------- the Intelligence Layer: all four in one view, read together ---------- */

export function allScene({ plot, ax, aw, small, snap, dpr, N, still }) {
  const gapX = small ? 22 : 44, gapY = small ? 18 : 38, name = small ? 20 : 30, head = small ? 26 : 46, pw = (aw - gapX) / 2, ph = (plot.height - head - gapY) / 2;
  const n = N / 4, high = ph - name;
  // left top, left bottom, right top, right bottom: the order the marks arrive in
  const box = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([c, r]) => ({ x: snap(ax + c * (pw + gapX)), y: plot.top + head + r * (ph + gapY) }));
  const cols = n / 5, thin = pw / cols, thinW = Math.max(1 / dpr, snap(thin * 0.6));
  const hour = pw / 24, hourW = snap(hour - Math.max(1.5, hour * 0.2)), hours = share(DAY, n), rise = Math.floor((high / (Math.max(...hours) + 1)) * dpr) / dpr;
  const who = []; hours.forEach((v, h) => { for (let l = 0; l < v; l++) who.push([h, l]); });
  const month = pw / 12, slots = n / 12, monthW = snap(month - (small ? 3 : 5)), row = Math.floor((high / (slots + 0.5)) * dpr) / dpr;
  const paid = COST.paid.map((v) => Math.round((v / COST.top) * slots)), used = COST.used.map((v) => Math.round((v / COST.top) * slots));
  const up = (v) => (v / SALES_TOP) * high * 1.05;
  // one reading line passes over all four at the same time
  const scan = (t) => (still ? -1 : ((t * 0.085) % 1) * 1.16 - 0.08);

  return {
    at(i, u, t, out) {
      const side = i < N / 2 ? 0 : 2, half = i % (N / 2), p = side + (half % 2), j = half >> 1, { x, y } = box[p], base = y + ph;
      out.o = 1;
      let v = FULL;
      if (p === 0) {
        out.x = snap(x + ((j / 5) | 0) * thin); out.w = thinW; out.h = snap((high / 5) * 0.58); out.y = y + name + ((j % 5) + 0.5) * (high / 5);
      } else if (p === 2) {
        const [h, l] = who[j];
        out.x = snap(x + h * hour); out.w = hourW; out.h = Math.max(1 / dpr, rise - 1.5); out.y = base - l * rise - out.h / 2;
      } else if (p === 1) {
        const m = (j / slots) | 0, k = j % slots;
        out.x = snap(x + m * month); out.w = monthW; out.h = Math.max(1 / dpr, row - 1.5); out.y = base - k * row - out.h / 2; out.o = k < paid[m] ? 1 : 0;
        v = k < used[m] ? 0.86 : 0.06;
      } else {
        const c = (j / 5) | 0, off = 2 - (j % 5), year = ((c + 0.5) / cols) * 3, ahead = year > 2, each = ahead ? (spread(year) * high * 2.1) / SALES_TOP / 5 : 0;
        out.x = snap(x + c * thin); out.w = thinW; out.h = ahead ? Math.max(1.5, each - 1) : 2; out.y = base - up(sales(year)) + off * each;
        v = ahead ? 0.66 - Math.abs(off) * 0.26 : 0.95;
        if (!ahead) out.o = 1 - smooth(range(u, SCENES[5].show)); // the line takes over
      }
      const s = scan(t), d = ((out.x - x) / pw - s) / 0.05;
      tint(out, PALE, PURPLE, v);
      if (s > -0.1 && u > T.actual[1]) { const near = Math.exp(-d * d) * 0.55; if (near > 0.01) toward(out, [74, 30, 110], near); }
    },
    under(g) { for (const b of box) hair(g, b.x, b.x + pw, b.y + ph + 1, dpr, AXIS); },
    over(g, u, on, t) {
      const last = box[3];
      g.strokeStyle = css(LINE); g.lineWidth = small ? 2 : 2.5; g.lineJoin = g.lineCap = 'round';
      trace(g, sales, 0.02, 2, (y) => last.x + (y / 3) * pw, (v) => last.y + ph - up(v));
      const s = scan(t);
      if (s < 0 || s > 1) return;
      g.globalAlpha = on * 0.75 * smooth(clamp(Math.min(s, 1 - s) * 14)); g.fillStyle = INK;
      for (const b of box) g.fillRect(b.x + s * pw, b.y + name - 4, 1, high + 4);
    },
    labels: [
      ['title', ax, plot.top], ['example', ax + aw, plot.top],
      ...box.flatMap((b, p) => [[`name-${p}`, b.x, b.y], [`note-${p}`, b.x + pw, b.y]]),
    ],
  };
}
