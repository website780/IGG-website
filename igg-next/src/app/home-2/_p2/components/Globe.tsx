'use client';

import { useEffect, useRef } from 'react';
import { HOME, PLACES } from '../about';

/*
 * A globe drawn with amCharts 5 in the blues of the main homepage's About map (the user's pick, 17 Dec), kept light for the
 * white page: a bright blue sea shaded like a lit ball, land nearly white, with the faintest blue to lilac. Navy arcs rise from Dubai to the cities where IGG's partners and clients
 * are, all in one colour, and a light runs out along each arc in turn while the globe turns slowly. Dragging sideways
 * spins it; it carries on turning a moment after it is let go. The wheel and a vertical swipe still scroll the page.
 *
 * amCharts is built only when the section comes near the screen, at a moment the page is not being scrolled, and everything
 * moving pauses while it is off screen and while the page scrolls: a turning globe has to be drawn again on every frame,
 * which on top of the scroll made it stutter (the user, 17 Dec). It picks up its turn a moment after the scroll stops.
 * With reduced motion the globe does not turn by itself and no lights run.
 * amCharts is free under its linkware licence, which needs its small logo to stay on the chart.
 */
// the About map's blues on /, lighter (the user found the deep blue too dark): its land wash, and its navy for the lines
const C = { seaLit: 0xa9ccff, sea: 0x6f98f6, seaEdge: 0x3f63d6, border: 0x4a72e8, grid: 0xffffff, line: 0x13308f, home: 0xffffff, text: 0x0c1d5e, halo: 0xffffff };
const LAND = [0xeaf6ff, 0xfbfcff, 0xf8f0ff]; // nearly white (the user, 17 Dec), with the faintest blue to lilac from left to right
const TURN = 100000; // ms for one full turn
const TILT = -24; // the northern hemisphere, where most of the places are, tipped towards the viewer

export default function Globe() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const build = async () => {
      const [am5, am5map, { default: worldLow }, { default: Animated }, { default: ResponsiveMax }] = await Promise.all([
        import('@amcharts/amcharts5'),
        import('@amcharts/amcharts5/map'),
        import('@amcharts/amcharts5-geodata/worldLow'),
        import('@amcharts/amcharts5/themes/Animated'),
        import('@amcharts/amcharts5/themes/ResponsiveMax'),
      ]);
      if (disposed) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const font = getComputedStyle(el).fontFamily;

      const root = am5.Root.new(el);
      root.setThemes([Animated.new(root), ResponsiveMax.new(root)]);

      const chart = root.container.children.push(am5map.MapChart.new(root, {
        projection: am5map.geoOrthographic(),
        panX: 'rotateX',
        panY: 'none', // the globe stays upright
        wheelX: 'none', // the wheel scrolls the page, never the globe
        wheelY: 'none',
        pinchZoom: false,
        rotationX: -HOME.longitude + 30, // Dubai a little right of centre at the start; the turn carries it across the face
        rotationY: TILT,
        paddingTop: 8, paddingBottom: 8, paddingLeft: 8, paddingRight: 8,
      }));

      // the sea: one polygon over the whole earth
      const sea = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
      // lit from the upper left, darker towards the rim, so it reads as a ball rather than a flat disc
      sea.mapPolygons.template.setAll({
        fill: am5.color(C.sea), fillOpacity: 1, strokeOpacity: 0,
        fillGradient: am5.RadialGradient.new(root, {
          x: am5.percent(36), y: am5.percent(30), radius: am5.percent(135),
          stops: [{ color: am5.color(C.seaLit) }, { color: am5.color(C.sea), offset: 0.45 }, { color: am5.color(C.seaEdge) }],
        }),
      });
      sea.data.push({ geometry: am5map.getGeoRectangle(90, 180, -90, -180) });

      const grid = chart.series.push(am5map.GraticuleSeries.new(root, { step: 20 }));
      grid.mapLines.template.setAll({ stroke: am5.color(C.grid), strokeOpacity: 0.16, strokeWidth: 1 });

      const land = chart.series.push(am5map.MapPolygonSeries.new(root, { geoJSON: worldLow, exclude: ['AQ'] }));
      // one smooth wash across all the land in view, not a colour per country
      land.mapPolygons.template.setAll({
        fill: am5.color(LAND[1]), stroke: am5.color(C.border), strokeOpacity: 0.45, strokeWidth: 0.5,
        fillGradient: am5.LinearGradient.new(root, { target: root.container, rotation: 0, stops: LAND.map((c) => ({ color: am5.color(c) })) }),
      });

      // an arc from Dubai to each place, raised a little higher the further it goes, kept low so it does not hang out past the globe
      const points = am5map.MapPointSeries.new(root, { latitudeField: 'latitude', longitudeField: 'longitude' });
      const lines = chart.series.push(am5map.MapLineSeries.new(root, { pointSeries: points }));
      lines.mapLines.template.setAll({ stroke: am5.color(C.line), strokeWidth: 1.4, strokeOpacity: 0.6, templateField: 'look' });

      // a light that runs from Dubai along each arc, one after another (its timing is set further down)
      const runners = chart.series.push(am5map.MapPointSeries.new(root, {}));
      runners.bullets.push(() => am5.Bullet.new(root, {
        sprite: am5.Circle.new(root, { radius: 3.5, fill: am5.color(0xffffff), stroke: am5.color(C.line), strokeWidth: 1.5 }),
      }));

      // the places on top of the arcs, Dubai first
      chart.series.push(points);
      points.bullets.push((_, __, dataItem) => {
        const d = dataItem.dataContext as { name: string; home?: boolean; main?: boolean };
        const box = am5.Container.new(root, {});
        box.children.push(am5.Circle.new(root, {
          radius: d.home ? 7 : 4.5,
          fill: am5.color(d.home ? C.home : C.line),
          stroke: am5.color(d.home ? C.line : 0xffffff),
          strokeWidth: d.home ? 4 : 1.5,
        }));
        if (d.home || d.main) {
          box.children.push(am5.Label.new(root, {
            text: d.name, fontFamily: font, fontSize: d.home ? 15 : 12, fontWeight: d.home ? '700' : '600', fill: am5.color(C.text),
            shadowColor: am5.color(C.halo), shadowBlur: 5, shadowOpacity: 1, // a soft white edge keeps the name readable on land and sea
            centerY: am5.p50, dx: d.home ? 12 : 8, populateText: false,
          }));
        }
        return am5.Bullet.new(root, { sprite: box });
      });
      points.data.setAll([
        { id: 'home', home: true, name: HOME.name, latitude: HOME.latitude, longitude: HOME.longitude },
        ...PLACES.map((p) => ({ id: p.id, name: p.name, latitude: p.latitude, longitude: p.longitude, main: p.main })),
      ]);
      lines.data.setAll(PLACES.map((p) => ({
        id: `to-${p.id}`,
        pointIds: ['home', p.id],
        look: { altitude: 25000 + distance(HOME, p) * 9 }, // low, so the arcs to the far side stay close to the rim
      })));

      type Run = { stop(): void; pause(): void; play(): void };
      const runs: Run[] = [];
      const timers: number[] = [];
      let on = true; // the globe is on screen
      let scrolling = false; // the page is being scrolled
      const moving = () => on && !scrolling;
      if (!still) {
        runners.data.setAll(PLACES.map((p) => ({ lineId: `to-${p.id}`, positionOnLine: 0 })));
        runners.dataItems.forEach((item, i) => {
          const p = PLACES[i];
          timers.push(window.setTimeout(() => {
            const run = item.animate({ key: 'positionOnLine', from: 0, to: 1, duration: 1800 + distance(HOME, p) * 0.18, loops: Infinity, easing: am5.ease.inOut(am5.ease.cubic) });
            if (!moving()) run.pause();
            runs.push(run);
          }, i * 420));
        });
      }

      // the slow turn, stopped while someone drags and picked up again from where it was left
      let spin: Run | undefined;
      let resume = 0;
      const turn = () => {
        spin?.stop();
        if (still) return;
        const x = chart.get('rotationX') ?? 0;
        spin = chart.animate({ key: 'rotationX', from: x, to: x - 360, duration: TURN, loops: Infinity, easing: am5.ease.linear });
        if (!moving()) spin.pause();
      };
      chart.chartContainer.events.on('pointerdown', () => { spin?.stop(); window.clearTimeout(resume); });
      chart.chartContainer.events.on('globalpointerup', () => { window.clearTimeout(resume); resume = window.setTimeout(turn, 1600); });
      turn();

      // nothing moves while the globe is off screen or the page is scrolling
      const sync = () => [spin, ...runs].forEach((a) => (moving() ? a?.play() : a?.pause()));
      const io = new IntersectionObserver((c) => { on = c[c.length - 1].isIntersecting; sync(); });
      io.observe(el);
      let settle = 0;
      const onScroll = () => {
        if (!scrolling) { scrolling = true; sync(); }
        window.clearTimeout(settle);
        settle = window.setTimeout(() => { scrolling = false; sync(); }, 220);
      };
      window.addEventListener('scroll', onScroll, { passive: true });

      chart.appear(900, 100);

      cleanup = () => {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.clearTimeout(settle);
        timers.forEach((t) => window.clearTimeout(t));
        window.clearTimeout(resume);
        root.dispose();
      };
    };

    // build the globe when it comes within a few screens, at the first pause in the scroll, so the work of building it
    // never lands in the middle of a scroll; if it reaches the screen first, it is built straight away
    let started = false, wait = 0, idle = 0;
    const start = () => {
      if (started) return;
      started = true;
      window.clearTimeout(wait);
      window.removeEventListener('scroll', later);
      near.disconnect(); seen.disconnect();
      build();
    };
    const later = () => {
      window.clearTimeout(wait);
      wait = window.setTimeout(() => {
        const ric = window.requestIdleCallback;
        if (ric) idle = ric(start, { timeout: 600 }); else start();
      }, 250);
    };
    const near = new IntersectionObserver((c) => {
      if (!c[c.length - 1].isIntersecting) return;
      near.disconnect();
      window.addEventListener('scroll', later, { passive: true });
      later();
    }, { rootMargin: '1500px 0px' });
    const seen = new IntersectionObserver((c) => { if (c[c.length - 1].isIntersecting) start(); });
    near.observe(el);
    seen.observe(el);

    return () => {
      disposed = true;
      near.disconnect(); seen.disconnect();
      window.removeEventListener('scroll', later);
      window.clearTimeout(wait);
      if (idle) window.cancelIdleCallback?.(idle);
      cleanup();
    };
  }, []);

  return <div className="p2-globe" ref={ref} aria-hidden="true" />;
}

/* the distance between two places in km, along the earth's surface */
function distance(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.latitude - a.latitude) * r) / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin(((b.longitude - a.longitude) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
