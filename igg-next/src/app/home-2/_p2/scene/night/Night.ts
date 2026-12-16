/*
 * Draws the night: a strip of time slides left under a fixed line that marks "now", and each lane's graph only exists
 * up to that line. The markup is components/Night.tsx, the looks are night.css, and what happens when is plan.ts.
 */
import { ATTACK, BARS, FAULT, FROM, JOBS, LAYER, LINKS, NOTES, OFF, ON, PEOPLE, REPORT, TO, clamp, clock, cost, lerp, office, range, smooth, timeAt, traffic } from './plan';

const all = (el: Element, q: string) => [...el.querySelectorAll<HTMLElement>(q)];
const f = (n: number) => +n.toFixed(1);

export class Night {
  private hour = 240; // px
  private now = 0; // where "now" is, from the left of the strip's window
  private lanes: { y: number; h: number }[] = [];
  private sky = { w: 0, h: 0 };
  private svg: SVGSVGElement;
  private links: SVGPathElement[] = [];
  private strips: HTMLElement[];
  private heads: HTMLElement[];
  private notes: HTMLElement[];
  private jobs: HTMLElement[];
  private hours: HTMLElement[];
  private was = { clock: '', office: '', t: NaN, u: NaN };
  private $: (q: string) => HTMLElement;

  constructor(private scene: HTMLElement) {
    this.$ = (q) => scene.querySelector<HTMLElement>(q)!;
    this.svg = scene.querySelector<SVGSVGElement>('.p2-night__graph')!;
    this.strips = all(scene, '.p2-night__strip');
    this.heads = all(scene, '.p2-night__head');
    this.notes = all(scene, '.p2-night__note');
    this.jobs = all(scene, '.p2-night__job');
    this.hours = all(scene, '.p2-night__hours span');
    this.resize();
  }

  /* ---------- draw the strip for this screen ---------- */
  resize() {
    const { $, scene } = this;
    const past = $('.p2-night__past'), board = $('.p2-night__board'), W = scene.clientWidth;
    const small = W < 560;
    this.hour = small ? 150 : 240;
    this.lanes = all(scene, '.p2-night__lane').map((l) => ({ y: l.offsetTop, h: l.offsetHeight }));
    const names = this.lanes.length ? $('.p2-night__lane p').offsetWidth : 0;
    this.now = Math.round((W - names) * (small ? 0.78 : 0.7));
    past.style.left = `${names}px`;
    past.style.width = `${this.now}px`;
    $('.p2-night__now').style.left = `${names + this.now}px`;
    $('.p2-night__hours').style.left = `${names}px`;
    const sky = $('.p2-night__sky');
    this.sky = { w: sky.clientWidth, h: sky.clientHeight };

    const height = board.clientHeight, width = (TO - FROM) * this.hour;
    const x = (t: number) => f((t - FROM) * this.hour);
    const base = (i: number) => this.lanes[i].y + this.lanes[i].h * 0.9; // the graph's zero line
    const tall = (i: number) => this.lanes[i].h * (small ? 0.66 : 0.6);
    const y = (i: number, v: number) => f(base(i) - v * tall(i));

    // network: traffic, with the part that failed drawn over it
    const line = (a: number, b: number, step: number) => {
      const p: string[] = [];
      for (let t = a; t <= b + 1e-6; t += step) p.push(`${x(t)} ${y(0, traffic(t))}`);
      return p.join('L');
    };
    const calm = `M${line(FROM, FAULT[0], 0.05)}L${line(FAULT[0], FAULT[1], 0.004)}L${line(FAULT[1], TO, 0.05)}`;
    const fault = `M${line(FAULT[0] - 0.004, FAULT[1] - 0.026, 0.004)}`;

    // sign-ins: bars
    const bar = (b: (typeof BARS)[number]) => {
      const w = this.hour * (b.bad ? 0.0108 : 0.036);
      return `M${f(+x(b.t) + w / 2)} ${f(base(1))}V${y(1, b.v)}`;
    };
    const good = BARS.filter((b) => !b.bad).map(bar).join(''), bad = BARS.filter((b) => b.bad).map(bar).join('');

    // cloud: steps down when services go off and up again when they come back; what that saves is shaded
    const edges = [FROM, ...OFF, ...ON, TO];
    const steps = edges.slice(0, -1).map((a, i) => `${x(a)} ${y(2, cost(a))}L${x(edges[i + 1])} ${y(2, cost(a))}`).join('L');
    const low = [...OFF, ...ON].slice(0, -1).map((a, i) => `${x(a)} ${y(2, cost(a))}L${x([...OFF, ...ON][i + 1])} ${y(2, cost(a))}`).join('L');
    const full = y(2, cost(FROM)), zero = f(base(2));

    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.setAttribute('width', String(width));
    this.svg.setAttribute('height', String(height));
    this.svg.style.left = `${FROM * this.hour}px`;
    const layerY = this.lanes[LAYER].y;
    this.svg.innerHTML = `
      <path class="is-fill" d="${calm}L${x(TO)} ${f(base(0))}L0 ${f(base(0))}Z"/><path class="is-line" d="${calm}"/><path class="is-line is-alert" d="${fault}"/>
      <path class="is-bars" style="stroke-width:${f(this.hour * 0.036)}" d="${good}"/><path class="is-bars is-bad" style="stroke-width:${f(this.hour * 0.0108)}" d="${bad}"/>
      <path class="is-block" d="M${x(ATTACK[1] + 0.012)} ${f(this.lanes[1].y + 7)}V${f(this.lanes[1].y + this.lanes[1].h - 7)}"/>
      <path class="is-fill" d="M${steps}L${x(TO)} ${zero}L0 ${zero}Z"/>
      <path class="is-saved" d="M${x(OFF[0])} ${full}L${low}L${x(ON[2])} ${full}Z"/><path class="is-was" d="M${x(OFF[0])} ${full}H${x(ON[2])}"/>
      <path class="is-line" d="M${steps}"/>
      ${LINKS.map((l) => {
        const at = x(l.at), from = l.lane === 3 ? this.lanes[3].y + this.lanes[3].h * 0.78 : l.lane === 1 ? base(1) : l.lane === 2 ? +y(2, cost(l.at)) : +y(0, l.up ? 0.1 : traffic(l.at - 0.01));
        return `<path data-link pathLength="1" class="is-link${l.strong ? ' is-strong' : ''}" d="${l.up ? `M${at} ${f(layerY + 1)}V${f(from)}` : `M${at} ${f(from)}V${f(layerY + 1)}`}"/>`;
      }).join('')}`;
    this.links = [...this.svg.querySelectorAll<SVGPathElement>('[data-link]')];

    const px = (t: number) => `${f(t * this.hour)}px`;
    this.jobs.forEach((el, i) => {
      el.style.left = px(JOBS[i].from);
      el.style.width = px(JOBS[i].to - JOBS[i].from);
      el.style.top = `${f(this.lanes[3].y + this.lanes[3].h / 2)}px`;
    });
    this.notes.forEach((el, i) => {
      const n = NOTES[i], lane = this.lanes[n.lane];
      el.style.left = `${f(n.at * this.hour - (n.lane === LAYER ? 0 : 8))}px`;
      el.style.top = `${f(lane.y + (n.lane === LAYER ? lane.h / 2 : lane.h * (small ? 0.36 : 0.32)))}px`;
    });
    this.hours.forEach((el) => { el.style.left = px(+el.dataset.t!); });
    this.was.t = NaN;
  }

  /* ---------- every frame ---------- */
  update(u: number) {
    const t = timeAt(u), { was, $ } = this;
    if (u === was.u && t === was.t) return;
    was.u = u;
    was.t = t;
    const slide = `translate3d(${(this.now - t * this.hour).toFixed(1)}px, 0, 0)`;
    this.strips.forEach((s) => { s.style.transform = slide; });

    const time = clock(t);
    if (time !== was.clock) { was.clock = time; $('.p2-night__clock b').textContent = time; }
    const people = Math.round(office(t) * PEOPLE);
    const says = people > 3 ? `${people} people in the office` : 'The office is closed';
    if (says !== was.office) { was.office = says; $('.p2-night__clock span').textContent = says; }

    // the light outside, and the sun and moon crossing the sky (both are hidden below its lower edge)
    const night = smooth(range(t, [0.8, 3.4])) * (1 - smooth(range(t, [11.2, 13]))), morning = smooth(range(t, [11.4, 13.4]));
    this.scene.parentElement!.style.setProperty('--night', night.toFixed(3));
    this.scene.parentElement!.style.setProperty('--morning', morning.toFixed(3));
    const { w, h } = this.sky;
    const arc = (el: HTMLElement, k: number, from: number, to: number) => {
      el.style.visibility = k > -0.2 && k < 1.2 ? 'inherit' : 'hidden';
      const low = h * 1.2, high = Math.max(h * 0.18, el.offsetHeight / 2 + 3); // its highest point is never cut off
      el.style.transform = `translate(${f(lerp(from, to, k) * w)}px, ${f(low + (high - low) * Math.sin(clamp(k, -0.2, 1.2) * Math.PI))}px)`;
    };
    const late = t > 7;
    arc($('.p2-night__sun'), late ? (t - 12.1) / 9 : 0.8 + (t + 0.6) / 10, late ? 0.46 : 0.2, late ? 1.1 : 0.94);
    arc($('.p2-night__moon'), (t - 1.6) / 11, 0.42, 0.92);

    // where each graph is right now
    const at = (i: number, v: number) => this.lanes[i].y + this.lanes[i].h * 0.9 - v * this.lanes[i].h * (this.hour < 200 ? 0.66 : 0.6);
    const y = [at(0, traffic(t)), at(2, cost(t))];
    this.heads.forEach((el, i) => { el.style.transform = `translateY(${f(y[i])}px)`; });
    this.heads[0].classList.toggle('is-alert', t > FAULT[0] && t < FAULT[1] - 0.01);

    LINKS.forEach((l, i) => {
      const k = range(t, [l.at, l.at + (l.strong && l.at > 7 && l.at < 10 ? 0.045 : 0.16)]);
      this.links[i].style.strokeDashoffset = (1 - k).toFixed(3);
      this.links[i].style.opacity = k > 0 ? '' : '0';
    });
    this.notes.forEach((el, i) => {
      const step = NOTES[i].steps.filter((s) => t >= s.t).pop();
      el.classList.toggle('is-in', !!step);
      if (!step || el.dataset.text === step.text) return;
      el.dataset.text = step.text;
      el.dataset.tone = step.tone;
      el.textContent = step.text;
    });
    this.jobs.forEach((el, i) => el.classList.toggle('is-done', t >= JOBS[i].to));

    const report = $('.p2-night__report'), k = smooth(range(u, REPORT.in));
    report.style.visibility = k > 0 ? 'inherit' : 'hidden';
    report.style.opacity = clamp(k * 2).toFixed(3);
    report.style.setProperty('--rise', `${((1 - k) * 90).toFixed(1)}px`);
    all(report, '[data-at]').forEach((el) => el.classList.toggle('is-in', u >= +el.dataset.at!));
  }
}
