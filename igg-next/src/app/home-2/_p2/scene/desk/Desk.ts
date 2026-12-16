/*
 * Moves the software window. The markup is components/Desk.tsx and the looks are desk.css; this works out where
 * things sit on this screen and, every frame, writes their positions and states straight to the page.
 */
import { route } from './map';
import { QUESTION } from './examples';
import { LOG, NET, T, clamp, inOut, lerp, morning, netState, range, smooth, type NetState } from './plan';
import { Cloud, Data, Signins, type View } from './views';

type Box = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };
/** a panel's place behind the headline: its centre on the screen, and its size beside its size in the window */
type Spot = Point & { s: number };
/** spot: behind the headline; end: under the Intelligence Layer; dock: its line in the window's menu */
type Mover = { el: HTMLElement; home: Box; spot: Spot; end: Spot; dock: Point; into: HTMLElement; k: number; drift: number; corner: boolean };

const ROWS = 3; // sign-ins in view
const SVG = 'http://www.w3.org/2000/svg';

export class Desk {
  private root: HTMLElement;
  private shell: HTMLElement;
  private net: Mover;
  private orders: HTMLElement;
  private log: HTMLElement;
  private cards: Mover[];
  private views: View[];
  private menu: HTMLElement[];
  private mark: HTMLElement;
  private layer: { el: HTMLElement; rows: HTMLElement[]; home: Box; dock: Point };
  private wires: SVGSVGElement; // join the small windows behind the headline
  private lines: SVGSVGElement; // run from the four up to the layer, at the end
  private state: NetState = 'ok';
  private at: Point = { x: 0, y: 0 };
  private phone = false; // held upright: the window sits above the copy
  private small = false; // any phone: the window's smaller layout
  private intro = 0;
  private started = false;
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  private shown = { rows: -1, orders: -1, typed: -1, off: -1, step: -1, turned: -1 };
  private stage: HTMLElement;
  private still: boolean;

  constructor(stage: HTMLElement, still: boolean) {
    this.stage = stage;
    this.still = still;
    const $ = (q: string) => stage.querySelector<HTMLElement>(q)!;
    this.root = $('.p2-desk');
    this.shell = $('.p2-desk__shell');
    this.orders = $('.p2-desk__orders');
    this.log = $('.p2-desk__log');
    const none = { x: 0, y: 0, w: 0, h: 0 };
    const mover = (el: HTMLElement, drift: number, corner: boolean): Mover => ({
      el, drift, corner, home: none, spot: { x: 0, y: 0, s: 1 }, end: { x: 0, y: 0, s: 1 }, dock: none, into: $(`[data-menu="${el.dataset.into}"]`), k: -1,
    });
    this.net = mover($('.p2-desk__net'), 0.4, true);
    this.cards = [...stage.querySelectorAll<HTMLElement>('.p2-desk__card')].map((el, i) => mover(el, 1.7 + i * 1.9, false));
    this.views = [new Signins($('[data-view="signins"]')), new Cloud($('[data-view="cloud"]')), new Data($('[data-view="data"]'))];
    this.menu = [...stage.querySelectorAll<HTMLElement>('[data-menu]')];
    this.mark = $('.p2-desk__mark');
    this.layer = { el: $('.p2-layer'), rows: [...stage.querySelectorAll<HTMLElement>('.p2-layer li')], home: none, dock: none };
    const svg = (name: string) => {
      const el = document.createElementNS(SVG, 'svg');
      el.setAttribute('class', name);
      el.setAttribute('aria-hidden', 'true');
      this.root.before(el);
      return el;
    };
    this.wires = svg('p2-wires');
    this.lines = svg('p2-wires is-up');
    this.resize();
  }

  /* ---------- where everything sits on this screen ---------- */
  resize() {
    const { stage, root } = this;
    const W = stage.clientWidth, H = stage.clientHeight;
    const box = (q: string) => {
      const el = stage.querySelector<HTMLElement>(q)!;
      return { left: el.offsetLeft, top: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    };
    this.phone = W <= 900 && W / H <= 1.1;
    this.small = this.phone || H < 520;
    const compact = !this.small && W < 1180;
    root.classList.toggle('is-compact', compact);
    root.classList.toggle('is-small', this.small);

    const chap = box('.p2-flow__chapter');
    chap.h = Math.max(...[...stage.querySelectorAll<HTMLElement>('.p2-flow__chapter')].map((c) => c.offsetHeight));
    const [wide, high] = this.small ? [36, 39.2] : [compact ? 58 : 72, 52];
    let e: number;
    if (this.phone) {
      const under = parseFloat(getComputedStyle(stage.querySelector('.p2-flow__chapter')!).bottom) || 86;
      const top = 78, room = H - under - chap.h - 16 - top;
      e = Math.min((W - 2 * 16) / wide, room / high, 15);
      this.at = { x: (W - wide * e) / 2, y: top + Math.max(0, (room - high * e) / 2) };
    } else {
      const x0 = chap.left + chap.w + Math.max(30, W * 0.034), x1 = W - clamp(W * 0.03, 24, 36);
      const top = H < 560 ? 18 : 84, bottom = H - (H < 560 ? 18 : 74);
      e = Math.min((x1 - x0) / wide, (bottom - top) / high, 14.5);
      // spare width goes to both sides; on a phone held sideways it all goes right, where the menu button is
      const spare = Math.max(0, x1 - x0 - wide * e) * (this.small ? 1 : 0.35);
      this.at = { x: x1 - wide * e - spare, y: (top + bottom - high * e) / 2 };
    }
    root.style.fontSize = `${e.toFixed(3)}px`;
    root.style.transform = `translate(${this.at.x.toFixed(1)}px, ${this.at.y.toFixed(1)}px)`;

    for (const m of [this.net, ...this.cards]) {
      m.home = { x: m.el.offsetLeft, y: m.el.offsetTop, w: m.el.offsetWidth, h: m.el.offsetHeight };
      m.k = -1; // placed afresh on the next frame
    }
    const list = stage.querySelector<HTMLElement>('.p2-desk__side ul')!, menu = !this.small && !compact;
    const top = { x: wide * e * 0.14, y: 2.2 * e }; // without a menu, they go into the window's top bar
    for (const c of [this.net, ...this.cards]) {
      c.dock = menu ? { x: list.offsetLeft + c.into.offsetLeft + c.into.offsetWidth * 0.4, y: list.offsetTop + c.into.offsetTop + c.into.offsetHeight / 2 } : top;
    }
    const line = stage.querySelector<HTMLElement>('.p2-desk__layer')!, { el } = this.layer;
    this.layer.home = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    this.layer.dock = menu ? { x: line.offsetLeft + line.offsetWidth * 0.42, y: line.offsetTop + line.offsetHeight / 2 } : top;
    this.views.forEach((v) => v.measure());
    this.shown.rows = -1;
    this.compose(W, H, box('.p2-flow__hero'));
    this.gather(e);
  }

  /* the ending: two rows of two under the layer, every row as wide as the layer itself */
  private gather(e: number) {
    const { home } = this.layer, gap = (this.small ? 1.2 : 1.8) * e, rise = (this.small ? 2.4 : 3.4) * e;
    const [signins, cloud, ask] = this.cards;
    let y = home.y + home.h + rise;
    for (const row of [[this.net, signins], [cloud, ask]]) {
      const h = (home.w - gap) / row.reduce((t, m) => t + m.home.w / m.home.h, 0);
      let x = home.x;
      for (const m of row) {
        const w = (h * m.home.w) / m.home.h;
        m.end = { x: this.at.x + x + w / 2, y: this.at.y + y + h / 2, s: w / m.home.w };
        x += w + gap;
      }
      y += h + gap;
    }
    // straight up to the layer; the lower two pass behind the upper two
    const top = this.at.y + home.y + home.h - 2;
    this.lines.innerHTML = [this.net, ...this.cards].map(({ end }, i) => {
      const d = route([[end.x, end.y], [end.x, top]]);
      return `<g><path d="${d}"/><path d="${d}" style="animation-delay:${-i * 0.9}s"/></g>`;
    }).join('');
  }

  /* the four small windows around the headline, and the lines that join them */
  private compose(W: number, H: number, hero: { left: number; top: number; w: number }) {
    const [signins, cloud, ask] = this.cards;
    const set = (m: Mover, x: number, y: number, width: number) => { m.spot = { x, y, s: width / m.home.w }; };
    const tall = (m: Mover, width: number) => (m.home.h / m.home.w) * width;
    const lines = [...this.stage.querySelectorAll<HTMLElement>('.p2-flow__hero .p2-flow__line > span')];
    // the headline's right edge; on a phone held sideways, the right edge of the sentence and buttons under it too
    const edge = hero.left + (this.small && !this.phone ? hero.w : Math.max(...lines.map((l) => l.offsetWidth)));
    const short = !this.phone && hero.top < 290 * Math.min(1, W / 1200);
    if (this.phone) {
      // two rows above the headline; on narrow phones the right-hand windows run off the edge
      const top = 84, h = hero.top - 14 - top, k = Math.min(W, h * 1.22), x = (W - k) / 2 + 14;
      set(this.net, x + k * 0.31, top + tall(this.net, k * 0.62) / 2, k * 0.62);
      set(cloud, x + k * 0.86, top + h * 0.3, k * 0.42);
      set(signins, x + k * 0.25, top + h - tall(signins, k * 0.5) / 2, k * 0.5);
      set(ask, x + k * 0.79, top + h - tall(ask, k * 0.5) / 2 - h * 0.03, k * 0.5);
    } else if (short) {
      // a short screen has no room above the headline, so all four stand to its right, in two rows
      const right = W - edge, v = right / 600, x = edge + 18, top = H * (this.small ? 0.04 : 0.11);
      const net = Math.min(390 * v, (W - x - 34) * (this.small ? 0.58 : 1), (H * 0.46 * this.net.home.w) / this.net.home.h), low = top + tall(this.net, net);
      set(this.net, x + net / 2, (top + low) / 2, net);
      const bill = W - x - net - 16 - 18;
      const half = tall(cloud, bill) / 2;
      set(cloud, W - 18 - bill / 2, Math.max(low - half - H * 0.03, this.small ? 60 + half : 0), bill); // below the phone menu button
      const who = (this.small ? 216 : 236) * v, data = (this.small ? 250 : 272) * v;
      set(signins, x + (this.small ? 0 : 12) + who / 2, low + H * 0.035 + tall(signins, who) / 2, who);
      set(ask, W - (this.small ? 18 : 26) - data / 2, low + H * (this.small ? 0.13 : 0.1) + tall(ask, data) / 2, data);
    } else {
      const right = W - edge, v = Math.min(W / 1440, H / 800);
      set(this.net, edge - right * 0.26, H * 0.246, 470 * v);
      set(cloud, W - 196 * v, H * 0.27, 256 * v);
      set(signins, edge + right * 0.31, H * 0.575, 306 * v);
      set(ask, W - 214 * v, H * 0.775, 340 * v);
    }
    const [net, sign, bill, data] = [this.net.spot, signins.spot, cloud.spot, ask.spot];
    const links: [Point, Point, 'x' | 'y'][] = [
      [net, bill, 'x'], [net, sign, this.phone || short ? 'y' : 'x'], [sign, data, 'x'], [bill, data, 'y'],
    ];
    if (!short) links.push([{ x: -20, y: net.y - 40 }, net, 'x']);
    this.wires.innerHTML = links.map(([p, q, first], i) => {
      const d = route([[p.x, p.y], first === 'x' ? [q.x, p.y] : [p.x, q.y], [q.x, q.y]], 34);
      return `<g><path d="${d}"/><path d="${d}" style="animation-delay:${-i * 1.3}s"/></g>`;
    }).join('');
  }

  start() { this.started = true; }
  setPointer(x: number, y: number) { this.mouse.tx = x; this.mouse.ty = y; }

  /* ---------- every frame ---------- */
  update(u: number, time: number, dt: number) {
    if (this.started) this.intro = this.still ? 1 : Math.min(1, this.intro + dt / 1.5);
    const m = this.mouse, ease = 1 - Math.exp(-dt * 4);
    m.x += (m.tx - m.x) * ease;
    m.y += (m.ty - m.y) * ease;

    const shell = smooth(range(u, T.shell));
    const opened = smooth(range(u, T.open));
    this.shell.style.opacity = (shell * (1 - opened)).toFixed(3);
    this.shell.style.transform = `translateY(${((1 - shell) * 5).toFixed(2)}em)`;

    // the view in the window: the old one leaves in the first half of a turn, the new one arrives in the second
    const leave = (i: number) => 1 - smooth(clamp(range(u, i < 3 ? T.turns[i] : T.close) / (i < 3 ? 0.5 : 1)));
    const arrive = (i: number) => smooth(clamp((range(u, T.turns[i - 1]) - 0.45) / 0.55));
    const first = leave(0);
    this.slide(this.orders, smooth(range(u, T.orders)) * first);
    this.slide(this.log, smooth(range(u, T.log)) * first);
    this.views.forEach((v, i) => {
      const k = arrive(i + 1) * leave(i + 1);
      this.slide(v.el, k);
      if (k > 0) v.update(u);
    });
    const turned = T.turns.reduce((t, r) => t + inOut(range(u, r)), 0);
    if (turned !== this.shown.turned) {
      this.shown.turned = turned;
      this.mark.style.transform = `translateY(${(turned * 2.75).toFixed(3)}em)`;
      this.menu.forEach((m, i) => m.classList.toggle('is-on', i === Math.round(turned)));
    }

    const ending = u > T.out[0][0];
    this.float(this.net, inOut(range(u, T.net)), 0, time, first);
    this.cards.forEach((c, i) => {
      const t = range(u, T.cards[i]);
      this.float(c, inOut(t), i + 1, time);
      c.into.style.setProperty('--seen', smooth(clamp((t - 0.8) / 0.2)).toFixed(2));
    });
    if (ending) [this.net, ...this.cards].forEach((m, i) => this.emerge(m, inOut(range(u, T.out[i])), time));
    this.layers(u);
    const wires = 1 - smooth(range(u, T.wires));
    this.wires.style.opacity = (wires * smooth(clamp((this.intro - 0.45) / 0.55))).toFixed(3);
    this.wires.style.visibility = wires > 0 ? '' : 'hidden';

    if (u < T.cards[2][1] || ending) this.play(time);
    this.network(u);
  }

  private slide(el: HTMLElement, k: number) {
    el.style.visibility = k > 0 ? 'inherit' : 'hidden';
    el.style.opacity = k.toFixed(3);
    el.style.transform = k < 1 ? `translateY(${((1 - k) * 3.5).toFixed(2)}em)` : '';
  }

  /* puts a panel's centre at x, y in the window, at size s */
  private put({ el, home, corner }: Mover, x: number, y: number, s: number) {
    const half = corner ? s / 2 : 0.5;
    el.style.transform = `translate(${(x - home.x - home.w * half).toFixed(1)}px, ${(y - home.y - home.h * half).toFixed(1)}px) scale(${s.toFixed(4)})`;
  }

  /* k: 0 behind the headline, 1 in the window: the network in its place, where `show` then fades it; the others in the menu */
  private float(p: Mover, k: number, i: number, time: number, show = 1) {
    const now = k * 2 + show;
    if (p.k === now && k === 1) return;
    p.k = now;
    const arrive = smooth(clamp(this.intro * 1.6 - i * 0.2));
    const loose = 1 - k, { home, spot, el } = p;
    const sway = this.still ? 0 : loose * (this.phone ? 3 : 6);
    const x = spot.x - this.at.x + sway * Math.sin(time * 0.5 + p.drift * 2) + this.mouse.x * loose * (6 + i * 4);
    const y = spot.y - this.at.y + sway * Math.cos(time * 0.62 + p.drift * 3) - this.mouse.y * loose * (4 + i * 3) + (1 - arrive) * 46;
    if (p === this.net) {
      const s = lerp(spot.s, 1, k);
      if (k < 1) this.put(p, (x - (home.w * spot.s) / 2 - home.x) * loose + home.x + (home.w * s) / 2, (y - (home.h * spot.s) / 2 - home.y) * loose + home.y + (home.h * s) / 2, s);
      else el.style.transform = show < 1 ? `translateY(${((1 - show) * 3.5).toFixed(2)}em)` : '';
      el.style.opacity = (arrive * show).toFixed(3);
      el.style.visibility = show > 0 ? 'inherit' : 'hidden';
    } else {
      this.put(p, lerp(x, p.dock.x, k), lerp(y, p.dock.y, k) - Math.sin(k * Math.PI) * 26, lerp(spot.s, 0.13, k));
      el.style.opacity = (arrive * (1 - smooth(clamp((k - 0.72) / 0.26)))).toFixed(3);
      el.style.visibility = k < 0.985 ? 'inherit' : 'hidden';
    }
    el.style.setProperty('--lift', loose.toFixed(3));
  }

  /* the ending: out of the menu (k 0) to its place under the layer (k 1), where it goes on working */
  private emerge(p: Mover, k: number, time: number) {
    p.k = -1; // so that scrolling back puts it in the window again
    const { el, end, dock } = p, sway = this.still ? 0 : k * 1.6;
    const x = end.x - this.at.x + sway * Math.sin(time * 0.5 + p.drift * 2), y = end.y - this.at.y + sway * Math.cos(time * 0.62 + p.drift * 3);
    this.put(p, lerp(dock.x, x, k), lerp(dock.y, y, k) - Math.sin(k * Math.PI) * 20, lerp(0.13, end.s, k));
    el.style.opacity = smooth(clamp(k / 0.3)).toFixed(3);
    el.style.visibility = k > 0 ? 'inherit' : 'hidden';
    el.style.setProperty('--lift', (k * 0.75).toFixed(3));
  }

  /* the layer grows out of its own line in the menu, the four are joined to it, and it starts to act on what they report */
  private layers(u: number) {
    const k = inOut(range(u, T.layer)), { el, rows, home, dock } = this.layer;
    el.style.visibility = k > 0 ? 'inherit' : 'hidden';
    this.lines.style.visibility = u > T.rise[0] ? '' : 'hidden';
    if (k <= 0) return;
    const s = lerp(0.16, 1, k), x = lerp(dock.x, home.x + home.w / 2, k) - home.x - home.w / 2, y = lerp(dock.y, home.y + home.h / 2, k) - home.y - home.h / 2;
    el.style.opacity = smooth(clamp(k / 0.3)).toFixed(3);
    el.style.transform = k < 1 ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})` : '';
    this.lines.style.opacity = smooth(range(u, T.rise)).toFixed(3);
    rows.forEach((r, i) => r.classList.toggle('is-in', u >= T.noticed[i]));
  }

  /* what the small windows do while they float: sign-ins come through, unused services go off, a question is answered */
  private play(time: number) {
    const [signins, cloud, ask] = this.cards;
    const { shown } = this;
    const rows = signins.el.querySelectorAll<HTMLElement>('li');
    const beat = this.still ? 1 : time / 2.3;
    const step = Math.floor(beat) + smooth(clamp((beat % 1) / 0.3));
    if (step !== shown.step) {
      shown.step = step;
      rows.forEach((r, i) => {
        const slot = (i + step) % rows.length; // 0 waits above the list, 1 to ROWS are in view
        r.style.transform = `translateY(${((slot - 1) * 4.7).toFixed(2)}em)`;
        r.style.opacity = (slot < 1 ? slot : clamp(ROWS + 1 - slot)).toFixed(2);
      });
    }
    const round = (time / 1.15) % 9;
    const off = this.still ? 3 : round > 8.2 ? 0 : clamp(Math.floor(round) - 1, 0, 3);
    if (off !== shown.off) {
      shown.off = off;
      cloud.el.querySelectorAll<HTMLElement>('[data-off]').forEach((b, i) => b.classList.toggle('is-off', i < off));
      cloud.el.querySelector<HTMLElement>('.p2-desk__note')!.textContent = ['Services nobody uses', 'Switching off what is not used', 'Switching off what is not used', 'Only what you use is left on'][off];
    }
    const talk = this.still ? 6 : time % 9;
    const typed = Math.round(clamp((talk - 0.6) / 2.2) * QUESTION.length);
    if (typed !== shown.typed) {
      shown.typed = typed;
      ask.el.querySelector<HTMLElement>('.p2-desk__ask span')!.textContent = QUESTION.slice(0, typed);
    }
    const said = smooth(clamp((talk - 3.4) / 0.5)) * (1 - smooth(clamp((talk - 8.4) / 0.4)));
    const answer = ask.el.querySelector<HTMLElement>('.p2-desk__answer')!;
    answer.style.opacity = said.toFixed(2);
    answer.style.transform = `translateY(${((1 - said) * 0.5).toFixed(2)}em)`;
  }

  /* ---------- Managed IT: a link is lost, the warehouse keeps working on the backup line, the link is repaired ---------- */
  private network(u: number) {
    const { stage, shown } = this;
    const state = netState(u);
    if (state !== this.state) {
      this.state = state;
      this.net.el.dataset.net = state;
      this.net.el.querySelector('.p2-desk__status')!.textContent = NET[state].status;
      stage.querySelectorAll('[data-site="warehouse"] span').forEach((el) => { el.textContent = NET[state].site; });
      stage.querySelectorAll('.p2-net__badge').forEach((el) => { el.textContent = NET[state].badge; });
    }
    const open = smooth(range(u, [T.lost - 0.04, T.lost + 0.08])) * (1 - inOut(range(u, T.repair)));
    stage.querySelectorAll<SVGPathElement>('.p2-net__line.is-main').forEach((p) => {
      const [at, size] = p.dataset.cut!.split(' ').map(Number);
      p.style.strokeDasharray = open > 0 ? `${at - (size * open) / 2} ${size * open} 100` : '';
    });
    const badge = smooth(range(u, [T.lost, T.lost + 0.08])) * (1 - smooth(range(u, [2.8, 2.9])));
    stage.querySelectorAll<HTMLElement>('.p2-net__badge').forEach((el) => el.style.setProperty('--o', badge.toFixed(3)));
    const line = inOut(range(u, T.reroute)), gone = smooth(range(u, [2.66, 2.84]));
    stage.querySelectorAll<SVGPathElement>('.p2-net__line.is-backup').forEach((p) => {
      p.style.strokeDashoffset = (1 - line).toFixed(3);
      p.style.opacity = line > 0 ? (1 - gone).toFixed(3) : '0';
    });

    const x = morning(u);
    const count = Math.round(96 + x * 344);
    if (count !== shown.orders) {
      shown.orders = count;
      this.orders.querySelector('strong')!.textContent = String(count);
      this.orders.querySelector('clipPath rect')!.setAttribute('width', (x * 296).toFixed(1));
    }

    const rows = LOG.filter((l) => l.at === undefined || u >= l.at).length;
    if (rows !== shown.rows) {
      shown.rows = rows;
      const list = this.log.querySelector('ul')!;
      list.style.transform = `translateY(${-Math.max(0, rows - (this.small ? 2 : 3)) * 3.2}em)`;
      [...list.children].forEach((li, i) => {
        li.classList.toggle('is-in', i < rows);
        li.classList.toggle('is-new', i === rows - 1 && LOG[i].at !== undefined);
      });
    }
  }

  dispose() { this.wires.remove(); this.lines.remove(); }
}
