/*
 * The window's views for Cybersecurity, Cloud and Data. Each one is told how far the story has got (u, in units) and
 * writes its state to the page, so scrolling back plays everything in reverse.
 */
import { ANSWER, ASK, BILL_WAS, CHECK_STEP, CLOUDS, GROWTH, HELD_STEPS, HOLD, MERGE, OFF, QUESTION, SALES, SCAN, SIGNINS, TIDY } from './examples';
import { clamp, inOut, lerp, range, smooth } from './plan';

export interface View { el: HTMLElement; measure(): void; update(u: number): void }

const all = (el: Element, q: string) => [...el.querySelectorAll<HTMLElement>(q)];
const one = (el: Element, q: string) => el.querySelector<HTMLElement>(q)!;
/** a panel's status line: the last entry whose point has passed */
function status(el: HTMLElement, steps: [number, string, string][], u: number) {
  const now = steps.filter(([at]) => u >= at).pop()!;
  if (el.dataset.tone === now[1] && el.textContent === now[2]) return;
  el.dataset.tone = now[1];
  el.textContent = now[2];
}

/* ---------- a stolen password passes the first check, fails the other two and is held ---------- */
export class Signins implements View {
  private rows: HTMLElement[];
  private marks: HTMLElement[][];
  private card: HTMLElement;
  private steps: HTMLElement[];
  private bad = SIGNINS.findIndex((s) => s.checks.includes(false));
  private from = { x: 0, y: 0 };
  private rowH = 0;

  constructor(public el: HTMLElement) {
    this.rows = all(el, '.p2-gate li');
    this.marks = this.rows.map((r) => all(r, '.p2-gate__check'));
    this.card = one(el, '.p2-hold__card');
    this.steps = all(el, '.p2-hold li');
  }

  measure() {
    const row = this.rows[this.bad], list = one(this.el, '.p2-gate'), hold = one(this.el, '.p2-hold');
    this.rowH = row.offsetHeight;
    this.from = {
      x: list.offsetLeft + row.offsetLeft - hold.offsetLeft - this.card.offsetLeft,
      y: list.offsetTop + row.offsetTop + (row.offsetHeight - this.card.offsetHeight) / 2 - hold.offsetTop - this.card.offsetTop,
    };
  }

  update(u: number) {
    const held = inOut(range(u, HOLD));
    this.rows.forEach((r, i) => {
      const s = SIGNINS[i], seen = s.at ? smooth(range(u, [s.at - 0.12, s.at])) : 1;
      const up = i > this.bad ? -held * this.rowH : 0;
      r.style.opacity = (i === this.bad ? seen * (1 - clamp(held / 0.08)) : seen).toFixed(3);
      r.style.transform = `translateY(calc(${up.toFixed(1)}px + ${((1 - seen) * 1.4).toFixed(2)}em))`;
      this.marks[i].forEach((m, j) => m.classList.toggle('is-in', u >= s.at + CHECK_STEP * (j + 1)));
      r.classList.toggle('is-done', u >= s.at + CHECK_STEP * 4);
      r.classList.toggle('is-bad', i === this.bad && u >= s.at + CHECK_STEP * 2);
    });
    const away = 1 - held;
    this.card.style.opacity = clamp(held / 0.08).toFixed(3);
    this.card.style.transform = held < 1 ? `translate(${(this.from.x * away).toFixed(1)}px, ${(this.from.y * away - Math.sin(held * Math.PI) * 18).toFixed(1)}px) rotate(${(Math.sin(held * Math.PI) * 2.4).toFixed(2)}deg)` : '';
    this.card.style.setProperty('--lift', Math.sin(held * Math.PI).toFixed(3));
    one(this.el, '.p2-hold__slot').style.opacity = (1 - smooth(clamp((held - 0.6) / 0.4))).toFixed(2);
    this.steps.forEach((s, i) => s.classList.toggle('is-in', u >= HELD_STEPS[i].at));
    const s = SIGNINS[this.bad].at;
    status(one(this.el, '.p2-desk__status'), [[-9, 'calm', 'Checking every sign-in'], [s + CHECK_STEP * 3, 'bad', 'Sign-in blocked'], [HOLD[1], 'done', 'Held by our team']], u);
  }
}

/* ---------- unused services are marked by a passing scan, switched off one by one, and the bill falls ---------- */
export class Cloud implements View {
  private spare: { el: HTMLElement; note: HTMLElement; mark: number; off: number; was: string }[] = [];
  private scan: HTMLElement;
  private total: HTMLElement;
  private bar: HTMLElement;
  private extra: HTMLElement;
  private rows: HTMLElement[];
  private shown = -1;

  constructor(public el: HTMLElement) {
    const cols = all(el, '.p2-fleet__cols > div');
    CLOUDS.forEach((c, i) => c.services.forEach((s, j) => {
      if (s.off === undefined) return;
      const li = all(cols[i], 'li')[j];
      this.spare.push({ el: li, note: one(li, 'small'), mark: lerp(SCAN[0], SCAN[1], 0.3 + i * 0.28), off: s.off, was: '' });
    }));
    this.scan = one(el, '.p2-fleet__scan');
    this.total = one(el, '.p2-bill strong');
    this.bar = all(el, '.p2-bill__bars i').pop()!;
    this.extra = one(el, '.p2-bill__bars u');
    this.rows = all(el, '.p2-saved li');
  }

  measure() { this.shown = -1; }

  update(u: number) {
    const s = range(u, SCAN);
    this.scan.style.opacity = (s > 0 && s < 1 ? Math.min(1, s * 8, (1 - s) * 8) : 0).toFixed(2);
    this.scan.style.left = `${(-18 + s * 118).toFixed(1)}%`;
    for (const p of this.spare) {
      const now = u >= p.off ? 'off' : u >= p.mark ? 'spare' : 'on';
      if (now === p.was) continue;
      p.was = now;
      p.el.dataset.state = now;
      p.note.textContent = now === 'off' ? 'Switched off' : now === 'spare' ? 'Not used since May' : 'In use';
    }
    const saved = OFF.reduce((t, o) => t + o.saves * smooth(range(u, [o.off, o.off + 0.12])), 0);
    const bill = Math.round((BILL_WAS - saved) / 100) * 100;
    if (bill !== this.shown) {
      this.shown = bill;
      this.total.textContent = `AED ${bill.toLocaleString('en')}`;
      this.bar.style.height = `${((bill / BILL_WAS) * 100).toFixed(1)}%`;
    }
    const waste = u >= this.spare[0].mark ? OFF.reduce((t, o) => t + o.saves, 0) - saved : 0;
    this.extra.style.height = `${((waste / bill) * 100).toFixed(1)}%`;
    this.rows.forEach((r, i) => r.classList.toggle('is-in', u >= OFF[i].off + 0.03));
    status(one(this.el, '.p2-desk__status'), [[-9, 'calm', 'Checking what is used'], [this.spare[0].mark, 'alert', 'Nobody uses these'], [OFF[OFF.length - 1].off + 0.08, 'done', 'Only what you use']], u);
  }
}

/* ---------- loose records line up, the wrong ones are corrected, the copy goes, and a question gets an answer ---------- */
export class Data implements View {
  private rows: HTMLElement[];
  private fixes: { el: HTMLElement; at: number }[] = [];
  private copy = SALES.findIndex((r) => r.copy);
  private rowH = 0;
  private typed = -1;

  constructor(public el: HTMLElement) {
    this.rows = all(el, '.p2-sales li');
    SALES.forEach((r, i) => {
      const spots = all(this.rows[i], '.p2-sales__fix');
      let n = 0;
      r.cells.forEach((c) => { if (typeof c !== 'string') this.fixes.push({ el: spots[n++], at: c[2] }); });
    });
  }

  measure() { this.rowH = this.rows[0].offsetHeight; }

  update(u: number) {
    const merged = inOut(range(u, MERGE));
    this.rows.forEach((r, i) => {
      const at = TIDY[0] + i * 0.03, k = inOut(range(u, [at, at + (TIDY[1] - TIDY[0]) - 0.15]));
      const [x, y, turn] = SALES[i].loose, loose = 1 - k;
      const isCopy = i === this.copy, up = i > this.copy ? -merged * this.rowH : isCopy ? -merged * this.rowH * 0.9 : 0;
      r.style.transform = `translate(${(x * loose).toFixed(2)}em, calc(${(y * loose).toFixed(2)}em + ${up.toFixed(1)}px)) rotate(${(turn * loose).toFixed(2)}deg)`;
      r.style.setProperty('--lift', loose.toFixed(3));
      r.style.opacity = isCopy ? (1 - smooth(merged)).toFixed(3) : '1';
      r.classList.toggle('is-copy', isCopy && u >= MERGE[0] - 0.05);
    });
    this.fixes.forEach((f) => f.el.classList.toggle('is-right', u >= f.at));
    status(one(this.el, '.p2-desk__status'), [[-9, 'alert', 'These do not agree'], [MERGE[1], 'done', 'Records agree']], u);
    one(this.el, '.p2-sales__sum').classList.toggle('is-in', u >= MERGE[1]);

    const typed = Math.round(range(u, ASK) * QUESTION.length);
    if (typed !== this.typed) {
      this.typed = typed;
      one(this.el, '.p2-ask__box span').textContent = QUESTION.slice(0, typed);
    }
    const said = smooth(range(u, ANSWER));
    const answer = one(this.el, '.p2-ask__answer');
    answer.style.opacity = said.toFixed(3);
    answer.style.transform = `translateY(${((1 - said) * 0.8).toFixed(2)}em)`;
    all(this.el, '.p2-ask li').forEach((li, i) => {
      li.style.opacity = smooth(range(u, [ANSWER[0] + i * 0.03, ANSWER[0] + i * 0.03 + 0.08])).toFixed(3);
      one(li, 'i').style.width = `${(GROWTH[i][1] * inOut(range(u, [ANSWER[0] + i * 0.04, ANSWER[0] + 0.24 + i * 0.04])) * 100).toFixed(1)}%`;
    });
  }
}
