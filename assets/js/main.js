import { CHAPTERS, LABELS, range, clamp } from './scene/timeline.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 900px)').matches || window.matchMedia('(pointer: coarse)').matches;

const story = $('#story');
const canvas = $('#webgl');
const nav = $('#nav');

/* ---------------- smooth scroll ---------------- */
let lenis = null;
async function initLenis() {
  if (reducedMotion) return;
  try {
    const { default: Lenis } = await import('lenis');
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
  } catch (e) {
    console.warn('Lenis unavailable, using native scroll', e);
  }
}

function scrollToY(y, duration = 2.0) {
  if (lenis) lenis.scrollTo(y, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
}
function storyY(p) {
  return story.offsetTop + p * (story.offsetHeight - window.innerHeight);
}

/* ---------------- story overlays ---------------- */
const overlays = $$('.hero, .chapter, .scrollcue', story).map((el) => ({
  el,
  a: parseFloat(el.dataset.in),
  b: parseFloat(el.dataset.out),
}));
const FADE = 0.022;

function updateOverlays(p) {
  overlays.forEach((o) => {
    const fin = o.a <= 0 ? 1 : range(p, o.a, o.a + FADE);
    const fout = 1 - range(p, o.b - FADE, o.b);
    const v = Math.min(fin, fout);
    const y = p < o.a + FADE ? (1 - fin) * 26 : -(1 - fout) * 26;
    o.el.style.setProperty('--o', v.toFixed(3));
    o.el.style.setProperty('--y', `${y.toFixed(1)}px`);
    if (v <= 0.001) o.el.setAttribute('data-hidden', '');
    else o.el.removeAttribute('data-hidden');
  });
}

/* rail + hud */
const railBtns = $$('.rail button');
const railFill = $('#railFill');
const hudChapter = $('#hudChapter');
const hudPct = $('#hudPct');
let lastChapter = -1;
function updateRail(p) {
  let idx = 0;
  CHAPTERS.forEach((c, i) => { if (p >= c.start) idx = i; });
  if (idx !== lastChapter) {
    lastChapter = idx;
    railBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx - 1));
    const c = CHAPTERS[idx];
    hudChapter.textContent = idx === 0 ? '00 · Seed' : `${String(idx).padStart(2, '0')} · ${c.label}`;
  }
  railFill.style.height = `${(clamp((p - 0.07) / 0.93) * 100).toFixed(2)}%`;
  hudPct.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
  story.classList.toggle('show-rail', p > 0.05 && p < 0.999);
}

$$('[data-goto]').forEach((b) => {
  b.addEventListener('click', (e) => {
    e.preventDefault();
    const target = parseFloat(b.dataset.goto);
    const dist = Math.abs(target - sProgress);
    scrollToY(storyY(target), 1.2 + dist * 2.2);
  });
});
$('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  scrollToY($('#after-story').offsetTop - 0, 1.6);
});

/* ---------------- annotation labels ---------------- */
const labelsEl = $('#labels');
const labels = LABELS.map((l) => {
  const el = document.createElement('div');
  el.className = 'tag' + (l.layer ? ' tag--layer' : '');
  el.innerHTML = `<i></i><span>${l.text}</span>`;
  labelsEl.appendChild(el);
  return { ...l, el, v3: null, shown: false };
});
const tmp = { x: 0, y: 0, visible: false };

function updateLabels(p, world) {
  labels.forEach((l) => {
    const o = range(p, l.win[0], l.win[0] + 0.012) * (1 - range(p, l.win[1] - 0.012, l.win[1]));
    if (o <= 0.001 || !world) {
      if (l.shown) { l.el.style.opacity = 0; l.shown = false; }
      return;
    }
    if (!l.v3) l.v3 = world.vec(l.pos);
    world.project(l.v3, tmp);
    if (!tmp.visible) { l.el.style.opacity = 0; l.shown = false; return; }
    l.shown = true;
    // keep annotations out of the copy column on desktop
    const W = window.innerWidth, H = window.innerHeight;
    const guard = W > 900 ? clamp((tmp.x - W * 0.4) / 80) : clamp((H * 0.5 - tmp.y) / 60);
    const edge = clamp((W - (W > 900 ? 150 : 130) - tmp.x) / 60) * clamp((tmp.x - 12) / 40) * clamp((tmp.y - 90) / 40);
    l.el.style.opacity = (o * guard * edge).toFixed(3);
    l.el.style.transform = `translate3d(${(tmp.x - 4).toFixed(1)}px, ${(tmp.y - 4).toFixed(1)}px, 0)`;
  });
}

/* ---------------- header ---------------- */
const lightSections = $$('[data-theme="light"]');
let lastY = 0;
function updateNav(y) {
  nav.classList.toggle('is-scrolled', y > story.offsetHeight - window.innerHeight * 0.5);
  let light = false;
  for (const s of lightSections) {
    const r = s.getBoundingClientRect();
    if (r.top <= 38 && r.bottom >= 38) { light = true; break; }
  }
  nav.classList.toggle('is-light', light);
  const pastStory = y > story.offsetHeight;
  if (pastStory && y > lastY + 4 && !nav.classList.contains('is-open')) nav.classList.add('is-hidden');
  else if (y < lastY - 4 || !pastStory) nav.classList.remove('is-hidden');
  lastY = y;
}
$('#burger').addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  $('#burger').setAttribute('aria-expanded', String(open));
});

/* ---------------- reveals ---------------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
$$('.reveal').forEach((el, i) => {
  // stagger siblings
  const sib = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [];
  const k = sib.indexOf(el);
  if (k > 0) el.style.transitionDelay = `${Math.min(k, 5) * 0.08}s`;
  io.observe(el);
});

/* ---------------- stack section ---------------- */
const STACK = [
  { n: '07', t: 'AI intelligence layer', k: 'Decisioning', d: 'Proprietary AI that sits above every layer to detect, predict and act. It turns operational telemetry and business data into decisions, automations and executive-level foresight.', r: ['AI-driven anomaly detection & self-healing', 'Predictive capacity, risk & performance models', 'Governed enterprise AI (AI-Gate, AI-Genesis)', 'Automation runbooks & executive reporting'] },
  { n: '06', t: 'BI tools', k: 'Reporting', d: 'Board-ready dashboards and KRA-aligned scorecards built on governed data. Reporting reflects a single version of the truth across IT and the business.', r: ['Executive dashboards & scorecards', 'Self-service analytics', 'Data Weaver natural-language insights', 'Report governance & access control'] },
  { n: '05', t: 'Applications + business systems', k: 'Systems of record', d: 'ERP, CRM, ITSM and line-of-business platforms integrated into one estate. We run, integrate and modernise them without disrupting the business that depends on them.', r: ['Application management & support', 'API & system integration', 'Legacy modernisation', 'Workflow automation & ITSM'] },
  { n: '04', t: 'Data lake', k: 'Storage & pipelines', d: 'A governed store for structured and unstructured data with lineage from source to consumption. Pipelines are observable, tested and owned so the data can be trusted.', r: ['Lakehouse & warehouse platforms', 'Ingestion & ELT pipelines', 'Data quality, lineage & catalog', 'Backup, immutability & recovery'] },
  { n: '03', t: 'Public cloud', k: 'Landing zones', d: 'Well-architected landing zones on Azure, AWS and Google Cloud with guardrails built in. Cost, security and compliance are managed continuously rather than audited after the fact.', r: ['Landing zone design & migration', 'Cloud security posture management', 'FinOps & cost optimisation', 'Managed cloud operations'] },
  { n: '02', t: 'Network', k: 'Transport & segmentation', d: 'Wired, wireless and WAN connectivity engineered for performance and isolation. Zero-trust segmentation keeps a compromise in one zone from becoming an incident everywhere.', r: ['SD-WAN & SASE', 'Zero Trust segmentation', 'Network monitoring & NOC', 'Firewalls, IPS & secure remote access'] },
  { n: '01', t: 'Endpoint', k: 'Devices & identity', d: 'Laptops, mobiles, servers and the identities behind them are the first control point. We manage the full device lifecycle with identity-first access so every session starts trusted.', r: ['Endpoint management & patching', 'Identity & access (SSO, MFA, conditional access)', 'EDR / XDR protection', 'Device lifecycle & asset tracking'] },
];
const layersEl = $('#stackLayers');
const detailEl = $('#stackDetail');
function selectLayer(i) {
  $$('button', layersEl).forEach((b, j) => {
    b.classList.toggle('is-active', i === j);
    b.setAttribute('aria-pressed', String(i === j));
  });
  const L = STACK[i];
  detailEl.innerHTML = `<div class="fade-in">
    <div class="stack__detail-num">${L.n}</div>
    <h3>${L.t}</h3><span class="kicker">${L.k}</span>
    <p>${L.d}</p>
    <h5>What we run</h5>
    <ul>${L.r.map((x) => `<li>${x}</li>`).join('')}</ul>
  </div>`;
}
STACK.forEach((L, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" aria-pressed="false"><b>${L.n}</b><strong>${L.t}</strong><small>${L.k}</small></button>`;
  li.querySelector('button').addEventListener('click', () => selectLayer(i));
  li.querySelector('button').addEventListener('mouseenter', () => { if (!isMobile) selectLayer(i); });
  layersEl.appendChild(li);
});
selectLayer(6);

/* ---------------- 3D world ---------------- */
let world = null;
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

async function initWorld() {
  if (!hasWebGL()) return null;
  try {
    const { World } = await import('./scene/World.js');
    const w = new World(canvas, { mobile: isMobile, reducedMotion });
    w.vec = (a) => {
      const v = w.camera.position.clone();
      v.set(a[0], a[1], a[2]);
      return v;
    };
    return w;
  } catch (e) {
    console.error('3D scene failed to start', e);
    return null;
  }
}

/* ---------------- loader ---------------- */
const pctEl = $('#loaderPct');
let pct = 0;
const pctTimer = setInterval(() => {
  pct = Math.min(92, pct + Math.random() * 9);
  pctEl.textContent = String(Math.floor(pct)).padStart(2, '0');
}, 90);

/* ---------------- main loop ---------------- */
let sProgress = 0;
let storyVisible = true;
let last = performance.now();
let frames = 0, frameAcc = 0, degraded = false;

new IntersectionObserver(([e]) => { storyVisible = e.isIntersecting; }, { threshold: 0 }).observe(story);

function rawProgress() {
  const r = story.getBoundingClientRect();
  const span = story.offsetHeight - window.innerHeight;
  return clamp(-r.top / span);
}

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (lenis) lenis.raf(now);

  const target = rawProgress();
  const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
  sProgress += (target - sProgress) * k;
  if (Math.abs(target - sProgress) < 0.00005) sProgress = target;

  updateNav(window.scrollY);

  if (storyVisible) {
    updateOverlays(sProgress);
    updateRail(sProgress);
    if (world) {
      world.update(sProgress, now / 1000, dt);
      world.render();
      updateLabels(sProgress, world);
      // adaptive quality: keep sampling 60-frame windows, step down while under ~40 fps
      if (!degraded && !document.hidden) {
        frames++; frameAcc += dt;
        if (frames === 60) {
          if (frameAcc / frames > 1 / 40 && !world.degrade()) degraded = true;
          frames = 0; frameAcc = 0;
        }
      }
    }
  }
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => { if (world) world.resize(); });

// QA helper (add ?debug to the URL): __igg.goto(0.5) jumps to a story progress value
if (new URLSearchParams(location.search).has('debug')) window.__igg = {
  get world() { return world; },
  goto(p) {
    const y = storyY(p);
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
    sProgress = p;
  },
  to(sel) {
    const y = $(sel).getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
  },
};
window.addEventListener('pointermove', (e) => {
  if (world) world.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
}, { passive: true });

(async function boot() {
  await initLenis();
  const fontsReady = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  const [w] = await Promise.all([initWorld(), fontsReady]);
  world = w;
  if (world) {
    // warm up: compile shaders for all states before revealing
    [0, 0.3, 0.55, 0.7, 0.85, 1, 0].forEach((p) => { world.update(p, 0, 0.016); world.render(); });
    story.classList.add('is-ready');
  }
  clearInterval(pctTimer);
  pctEl.textContent = '100';
  sProgress = rawProgress();
  requestAnimationFrame((t) => { last = t; loop(t); });
  setTimeout(() => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-in');
  }, 250);
})();
