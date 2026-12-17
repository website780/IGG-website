/* eslint-disable @next/next/no-img-element -- the logos are small SVG files, served as they are */
import Icon from './DeskIcon';
import { BILL_WAS, CHECKS, CLOUDS, COLUMNS, GROWTH, HELD_STEPS, MONTHS, NOTICED, OFF, SALES, SIGNINS, TEAM, type Cell } from '../scene/desk/examples';

/* The window's other three views and the layer that ends the story. Markup only: scene/desk/views.ts moves them. */

const Head = ({ title, status }: { title: string; status: string }) => (
  <div className="p2-desk__head"><b>{title}</b><span className="p2-desk__status">{status}</span></div>
);

export function SigninsView() {
  return (
    <div className="p2-view is-signin" data-view="signins">
      <div className="p2-desk__panel p2-gate">
        <Head title="Sign-ins" status="Checking every sign-in" />
        <p className="p2-gate__cols">{CHECKS.map((c) => <span key={c}>{c}</span>)}</p>
        <ul>
          {SIGNINS.map((s) => (
            <li key={s.who + s.from}>
              <i>{s.who[0]}</i>
              <b>{s.who}</b><small>{s.from}</small>
              {s.checks.map((ok, i) => <span className="p2-gate__check" data-ok={ok} key={CHECKS[i]}><Icon name={ok ? 'tick' : 'stop'} /></span>)}
              <em>{s.checks.every(Boolean) ? 'Allowed' : 'Blocked'}</em>
            </li>
          ))}
        </ul>
      </div>

      <div className="p2-desk__panel p2-hold">
        <p><b>Held apart</b></p>
        <div className="p2-hold__slot">Nothing held</div>
        <div className="p2-hold__card"><i><Icon name="warn" /></i><b>Omar&apos;s password</b><small>Unknown device</small></div>
        <ul>{HELD_STEPS.map((s) => <li key={s.text}><Icon name="tick" />{s.text}</li>)}</ul>
      </div>

      <div className="p2-desk__panel p2-team">
        <p><b>Security team</b><span>Day and night</span></p>
        <ul>{TEAM.map((t) => <li key={t.who}><i>{t.who[0]}</i><b>{t.who}</b><small>{t.role}</small></li>)}</ul>
      </div>
    </div>
  );
}

export function CloudView() {
  return (
    <div className="p2-view is-costs" data-view="cloud">
      <div className="p2-desk__panel p2-fleet">
        <Head title="Cloud services" status="Checking what is used" />
        <div className="p2-fleet__cols">
          {CLOUDS.map((c) => (
            <div key={c.name}>
              <img src={c.logo} alt="" style={{ height: `${c.h}em` }} />
              <ul>
                {c.services.map((s) => (
                  <li data-spare={s.off !== undefined || undefined} key={s.name}>
                    <b>{s.name}</b><small>In use</small>
                    <span className="p2-fleet__switch" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="p2-fleet__scan" />
      </div>

      <div className="p2-desk__panel p2-bill">
        <p><b>Monthly bill</b><strong>AED {BILL_WAS.toLocaleString('en')}</strong></p>
        <div className="p2-bill__bars">
          {MONTHS.map(([m, v], i) => <div key={m}><i style={{ height: `${v * 100}%` }}>{i === MONTHS.length - 1 && <u />}</i><span>{m}</span></div>)}
        </div>
      </div>

      <div className="p2-desk__panel p2-saved">
        <p><b>Switched off</b></p>
        <ul>{OFF.map((s) => <li key={s.name}><Icon name="tick" /><b>{s.name}</b><span>AED {s.saves.toLocaleString('en')}</span></li>)}</ul>
      </div>
    </div>
  );
}

const Value = ({ cell }: { cell: Cell }) => (typeof cell === 'string' ? <span>{cell}</span> : <span className="p2-sales__fix"><s>{cell[0]}</s><b>{cell[1]}</b></span>);

export function DataView() {
  return (
    <div className="p2-view is-data" data-view="data">
      <div className="p2-desk__panel p2-sales">
        <Head title="Sales records" status="These do not agree" />
        <p className="p2-sales__cols">{COLUMNS.map((c) => <span key={c}>{c}</span>)}</p>
        <ul>
          {SALES.map((r, i) => <li data-copy={r.copy} key={i}>{r.cells.map((c, j) => <Value cell={c} key={COLUMNS[j]} />)}</li>)}
        </ul>
        <p className="p2-sales__sum">Four mistakes corrected, one copy taken out</p>
      </div>

      <div className="p2-desk__panel p2-ask">
        <p className="p2-ask__box"><Icon name="search" /><span /></p>
        <div className="p2-ask__answer">
          <p><b>Abu Dhabi grew the most</b>, ahead of Riyadh and the head office.</p>
          <small>From three sources, checked this morning</small>
        </div>
        <ul>{GROWTH.map(([name, v]) => <li key={name}><span>{name}</span><i style={{ width: `${v * 100}%` }} /></li>)}</ul>
      </div>
    </div>
  );
}

/* the ending: one layer over all four */
export function LayerPanel() {
  return (
    <div className="p2-layer">
      <p><Icon name="layers" /><b>Intelligence Layer</b></p>
      <ul>{NOTICED.map((n) => <li key={n}><Icon name="tick" />{n}</li>)}</ul>
    </div>
  );
}
