import type { PillarId } from '@/content/home';

/*
 * Product-style visuals for the four service cards, built in HTML and SVG so they stay sharp and
 * light. They are decorative (the cards carry the real text) and hidden from assistive technology.
 * Entrance motion keys off the card's .is-visible (added by RevealObserver); looping motion runs only
 * while the grid has .is-live. All figures are illustrative.
 */

const Check = () => (
  <svg className="lt-art__check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
);

/* network operations: uptime chart, live readings, and a service desk incident resolved on top */
function Managed() {
  const line = 'M0 30 C18 26 32 31 52 27 S88 22 108 27 S148 32 168 26 S184 44 194 47 S210 27 232 25 S272 29 300 22';
  return (
    <div className="lt-art lt-art--managed">
      <div className="lt-art__win lt-mw">
        <div className="lt-mw__bar"><span>Network operations</span><span>Updated just now</span></div>
        <div className="lt-mw__body">
          <div>
            <p className="lt-art__label">Network uptime, last 30 days</p>
            <p className="lt-art__big">99.98%</p>
            <svg className="lt-mw__chart" viewBox="0 0 300 90" preserveAspectRatio="none">
              <defs>
                <linearGradient id="mw-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" style={{ stopColor: 'var(--art-glow)' }} stopOpacity="0.22" />
                  <stop offset="1" style={{ stopColor: 'var(--art-glow)' }} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${line} L300 90 L0 90 Z`} fill="url(#mw-fill)" />
              <path className="lt-mw__line" d={line} />
            </svg>
          </div>
          <ul className="lt-mw__rows">
            <li><span>Network monitoring</span><b>1,284 devices online</b></li>
            <li><span>Endpoint management</span><b>98.6% patched</b><i style={{ '--v': 0.986 } as React.CSSProperties} /></li>
            <li><span>Patch and change</span><b>36 changes this week</b></li>
          </ul>
        </div>
      </div>
      <div className="lt-mw__toast">
        <Check />
        <div><b>P2 incident resolved in 18 min</b><span>Core switch failover, Dubai HQ</span></div>
      </div>
    </div>
  );
}

/* the SOC: headline numbers over a feed of contained threats that scrolls while on screen */
const FEED = [
  { sev: 'critical', t: 'Ransomware behaviour stopped', m: 'Endpoint EDR, 2 min ago', s: 'Contained' },
  { sev: 'high', t: 'Phishing link quarantined', m: 'Email security, 6 min ago', s: 'Quarantined' },
  { sev: 'medium', t: 'Impossible-travel sign-in', m: 'Identity, 11 min ago', s: 'Blocked' },
  { sev: 'high', t: 'Exposed RDP port closed', m: 'Vulnerability management, 23 min ago', s: 'Remediated' },
  { sev: 'medium', t: 'Firewall rule drift', m: 'Compliance, 31 min ago', s: 'Corrected' },
  { sev: 'low', t: 'Privileged session reviewed', m: 'Access governance, 48 min ago', s: 'Cleared' },
];

function Security() {
  return (
    <div className="lt-art lt-art--security">
      <div className="lt-art__win lt-sec">
        <div className="lt-sec__head">
          <div><p className="lt-art__label">Threats contained today</p><p className="lt-art__big">1,412</p></div>
          <div className="lt-sec__mttr"><p className="lt-art__label">Mean time to respond</p><p className="lt-art__mid">9 min</p></div>
        </div>
        <div className="lt-sec__feed">
          {/* the feed is listed twice so the scroll can loop without a jump */}
          <ul className="lt-sec__list">
            {[...FEED, ...FEED].map((f, i) => (
              <li key={i} className={`lt-sev-${f.sev}`}>
                <span className="lt-sec__sev" />
                <div><b>{f.t}</b><span>{f.m}</span></div>
                <em><Check />{f.s}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* FinOps: spend falling month on month, and where it goes across the three clouds */
const SPEND = [1, 0.94, 0.86, 0.8, 0.75, 0.71, 0.69];
const CLOUDS = [
  { logo: 'azure.svg', v: 0.52, amount: '$42.3k' },
  { logo: 'aws.svg', v: 0.34, amount: '$27.7k' },
  { logo: 'google-cloud.svg', v: 0.14, amount: '$11.4k' },
];

function Cloud() {
  return (
    <div className="lt-art lt-art--cloud">
      <div className="lt-art__win lt-cl">
        <div className="lt-cl__head">
          <div><p className="lt-art__label">Monthly cloud spend</p><p className="lt-art__big">$81.4k</p></div>
          <p className="lt-cl__delta">31% lower in six months</p>
        </div>
        <div className="lt-cl__bars">
          {SPEND.map((h, i) => <span key={i} style={{ '--h': h, '--i': i } as React.CSSProperties} />)}
        </div>
        <ul className="lt-cl__split">
          {CLOUDS.map((c) => (
            <li key={c.logo}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small static partner logos */}
              <img src={`/partners/${c.logo}`} alt="" loading="lazy" decoding="async" />
              <i style={{ '--v': c.v } as React.CSSProperties} />
              <b>{c.amount}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* data to decision: sources feed a governed platform, which answers a plain-language question */
const SOURCES = ['ERP', 'CRM', 'ITSM', 'IoT sensors'];

function Data() {
  // wires run from each source (spaced evenly down the column) into the middle of the platform
  const ys = SOURCES.map((_, i) => ((i + 0.5) / SOURCES.length) * 100);
  return (
    <div className="lt-art lt-art--data">
      <div className="lt-dt">
        <ul className="lt-dt__src">{SOURCES.map((s) => <li key={s}>{s}</li>)}</ul>
        <svg className="lt-dt__wires" viewBox="0 0 56 100" preserveAspectRatio="none">
          {ys.map((y) => <path key={y} d={`M0 ${y} C30 ${y} 26 50 56 50`} />)}
          {ys.map((y) => <path key={`f${y}`} className="lt-dt__flow" d={`M0 ${y} C30 ${y} 26 50 56 50`} />)}
        </svg>
        <div className="lt-art__win lt-dt__hub">
          <p className="lt-art__label">Governed data platform</p>
          <ul>
            <li><span>Data quality</span><b>99.2%</b><i style={{ '--v': 0.992 } as React.CSSProperties} /></li>
            <li><span>Lineage tracked</span><b>1,920 tables</b></li>
            <li><span>Access policies</span><b>214 enforced</b></li>
          </ul>
        </div>
        <svg className="lt-dt__wires lt-dt__wires--out" viewBox="0 0 44 100" preserveAspectRatio="none">
          <path d="M0 50 L44 50" />
          <path className="lt-dt__flow" d="M0 50 L44 50" />
        </svg>
        <div className="lt-art__win lt-dt__ask">
          <p className="lt-dt__q"><span className="lt-art__label">Asked by Operations</span>Which sites will pass 85% storage capacity next quarter?</p>
          <p className="lt-dt__a">
            <b>Dubai DC2 in March and the Riyadh edge site in May.</b> Expanding the storage tier this month avoids both.
          </p>
          <p className="lt-dt__by">Answered by the IGG Intelligence Layer</p>
        </div>
      </div>
    </div>
  );
}

const ART: Record<PillarId, () => React.ReactElement> = { managed: Managed, security: Security, cloud: Cloud, data: Data };

export default function ServiceArt({ id }: { id: PillarId }) {
  const Art = ART[id];
  return <Art />;
}
