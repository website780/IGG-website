import Link from 'next/link';
import { CTA } from '@/content/home';
import { CONTACT } from '@/content/site';

/*
 * The closing band: one large line and a button on warm colour, over slow waves that deepen into the footer's purple.
 * Each wave repeats every 1200 units and slides by exactly one repeat, so the loop has no seam.
 */
const wave = (y: number, a: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 3600; x += 1200) d += ` C${x + 200} ${y - a} ${x + 400} ${y - a} ${x + 600} ${y} S${x + 1000} ${y + a} ${x + 1200} ${y}`;
  return `${d} V600 H0 Z`;
};
const WAVES = [
  { y: 250, a: 120, fill: '#d62a78', time: 38 },
  { y: 330, a: 96, fill: '#b0248a', time: 30 },
  { y: 410, a: 76, fill: '#7f2399', time: 44 },
  { y: 490, a: 54, fill: '#521a7c', time: 34 },
];

export default function ContactBand() {
  return (
    <section className="talk" aria-labelledby="talk-title">
      <svg className="talk__waves" viewBox="0 0 2400 600" preserveAspectRatio="none" aria-hidden="true">
        {WAVES.map((w, i) => (
          <path key={w.y} d={wave(w.y, w.a)} fill={w.fill} style={{ animationDuration: `${w.time}s`, animationDelay: `${-7 * i - 5}s` }} />
        ))}
      </svg>
      <div className="wrap talk__inner">
        <h2 className="reveal" id="talk-title">{CTA.title}</h2>
        <p className="reveal">{CTA.copy}</p>
        <div className="talk__ways reveal">
          <Link className="btn btn--lg talk__btn" href={CTA.button.href}>
            {CTA.button.label}
            <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
        </div>
      </div>
    </section>
  );
}
