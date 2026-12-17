import Icon from './DeskIcon';
import { CloudView, DataView, LayerPanel, SigninsView } from './DeskViews';
import { PHONE, WIDE, type NetMap } from '../scene/desk/map';
import { LOG, NET, ORDERS } from '../scene/desk/plan';

/*
 * The software window beside the story, and the small windows it is made from. Only the markup: where everything
 * sits and how it moves is in scene/desk/Desk.ts, and the sizes are in desk.css, in em of the window.
 * Everything in it is an example, and the title bar says so. Screen readers skip it: the copy tells the same story.
 */

export const MENU = [
  { id: 'network', icon: 'network', label: 'Network' },
  { id: 'signins', icon: 'shield', label: 'Sign-ins' },
  { id: 'cloud', icon: 'cloud', label: 'Cloud costs' },
  { id: 'data', icon: 'data', label: 'Data' },
] as const;

function Network({ map, className }: { map: NetMap; className: string }) {
  return (
    <div className={`p2-net ${className}`}>
      <svg viewBox={`0 0 ${map.w} ${map.h}`}>
        <path className="p2-net__spare" d={map.backup} />
        {map.lines.map((d) => <path className="p2-net__line" d={d} key={d} />)}
        <path className="p2-net__line is-main" data-cut={`${map.cut.at} ${map.cut.size}`} pathLength={100} d={map.main} />
        <path className="p2-net__line is-backup" pathLength={1} d={map.detour} />
        {map.lines.map((d, i) => <path className="p2-net__run" style={{ animationDelay: `${-i * 0.7}s` }} d={d} key={d} />)}
        <path className="p2-net__run is-main" d={map.main} />
        <path className="p2-net__run is-detour" d={map.detour} />
      </svg>
      {map.sites.map((s) => (
        <div className="p2-net__site" data-site={s.id} style={{ left: `${(s.x / map.w) * 100}%`, top: `${(s.y / map.h) * 100}%` }} key={s.id}>
          <Icon name={s.icon} />
          <b>{s.name}</b>
          <span>{s.note}</span>
        </div>
      ))}
      <p className="p2-net__badge" style={{ left: `${(map.cut.x / map.w) * 100}%`, top: `${(map.cut.y / map.h) * 100}%` }}>{NET.ok.badge}</p>
    </div>
  );
}

const SIGNINS: { who: string; from: string; ok: boolean }[] = [
  { who: 'Sara', from: 'Head office', ok: true },
  { who: 'Omar', from: 'Riyadh', ok: true },
  { who: 'Unknown device', from: 'Not recognised', ok: false },
  { who: 'Priya', from: 'Working from home', ok: true },
  { who: 'Daniel', from: 'Warehouse', ok: true },
  { who: 'Aisha', from: 'Abu Dhabi', ok: true },
];

/** each service's share of the bill; `off` marks the ones nobody uses */
const BILL: { share: number; off?: true }[] = [{ share: 0.92 }, { share: 0.7, off: true }, { share: 0.78 }, { share: 0.5, off: true }, { share: 0.62 }, { share: 0.84, off: true }, { share: 0.46 }];

const CH = { w: 296, h: 74 };
const orders = `M${ORDERS.map((v, i) => `${((i / (ORDERS.length - 1)) * CH.w).toFixed(1)} ${((1 - v) * CH.h).toFixed(1)}`).join('L')}`;

export default function Desk() {
  return (
    <div className="p2-desk" aria-hidden="true">
      <div className="p2-desk__shell">
        <div className="p2-desk__side">
          <p>Your company</p>
          <ul>
            <li className="p2-desk__mark" />
            {MENU.map((m) => <li data-menu={m.id} key={m.id}><Icon name={m.icon} />{m.label}</li>)}
          </ul>
          <div className="p2-desk__layer"><Icon name="layers" />Intelligence Layer</div>
        </div>
        <div className="p2-desk__bar">
          <span><Icon name="search" />Search people and sites</span>
          <em>Example data</em>
        </div>
      </div>

      <div className="p2-desk__panel p2-desk__net" data-into="network" data-net="ok">
        <div className="p2-desk__head">
          <b>Network</b>
          <span className="p2-desk__status">{NET.ok.status}</span>
        </div>
        <Network map={WIDE} className="is-wide" />
        <Network map={PHONE} className="is-phone" />
      </div>

      <div className="p2-desk__panel p2-desk__orders">
        <p><b>Orders sent from the warehouse</b><strong>0</strong></p>
        <svg viewBox={`0 0 ${CH.w} ${CH.h}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="p2-orders-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9354cd" stopOpacity="0.2" /><stop offset="1" stopColor="#9354cd" stopOpacity="0" /></linearGradient>
            <clipPath id="p2-orders-clip"><rect x="0" y="-6" width={CH.w} height={CH.h + 12} /></clipPath>
          </defs>
          <g clipPath="url(#p2-orders-clip)">
            <path d={`${orders}L${CH.w} ${CH.h}L0 ${CH.h}Z`} fill="url(#p2-orders-fill)" />
            <path className="p2-desk__trace" d={orders} />
          </g>
        </svg>
        <ul><li>08:30</li><li>09:30</li><li>10:30</li></ul>
      </div>

      <div className="p2-desk__panel p2-desk__log">
        <b>Today</b>
        <div>
          <ul>
            {LOG.map((l) => <li data-tone={l.tone} key={l.time}><time>{l.time}</time><span>{l.text}</span></li>)}
          </ul>
        </div>
      </div>

      <SigninsView />
      <CloudView />
      <DataView />
      <LayerPanel />

      <div className="p2-desk__panel p2-desk__card is-signins" data-into="signins">
        <p className="p2-desk__name"><Icon name="shield" />Sign-ins</p>
        <ul>
          {SIGNINS.map((s) => (
            <li data-ok={s.ok} key={s.who}>
              <i>{s.ok ? s.who[0] : <Icon name="warn" />}</i>
              <b>{s.who}</b><small>{s.from}</small>
              <em><Icon name={s.ok ? 'tick' : 'stop'} />{s.ok ? 'Allowed' : 'Blocked'}</em>
            </li>
          ))}
        </ul>
      </div>

      <div className="p2-desk__panel p2-desk__card is-cloud" data-into="cloud">
        <p className="p2-desk__name"><Icon name="cloud" />Cloud costs</p>
        <div className="p2-desk__bars">{BILL.map((b, i) => <i data-off={b.off} style={{ height: `${b.share * 100}%` }} key={i} />)}</div>
        <p className="p2-desk__note">Unused services switched off</p>
      </div>

      <div className="p2-desk__panel p2-desk__card is-ask" data-into="data">
        <p className="p2-desk__name"><Icon name="data" />Ask your data</p>
        <p className="p2-desk__ask"><span /></p>
        <p className="p2-desk__answer"><b>Abu Dhabi</b>, ahead of Riyadh and the head office</p>
      </div>
    </div>
  );
}
