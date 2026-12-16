import { COST_GRID, HOURS, MONTHS, SALES_GRID, SAVED, SIGNIN_GRID, SITES } from '../scene/charts/plan';

/*
 * The charts in the opening story: a canvas for the marks (scene/charts) and the words on them, one set per chart.
 * data-k names a word for scenes.js, which puts it in place; data-a says which side of that place it sits on.
 * Hidden from screen readers, because the copy beside it says the same in sentences.
 */

type Key = { look: 'full' | 'pale' | 'line'; text: string; k?: string };

function Head({ title, keys }: { title: React.ReactNode; keys?: Key[] }) {
  return (
    <>
      <p className="p3-chart__title" data-k="title">{title}</p>
      <p data-k="example" data-a="right" className="p3-chart__example">Example data</p>
      {keys && (
        <p className="p3-chart__key" data-k="key">
          {keys.map((k) => <span key={k.text} data-k={k.k}><i data-look={k.look} />{k.text}</span>)}
        </p>
      )}
    </>
  );
}

export default function Charts() {
  return (
    <div className="p3-chart" aria-hidden="true">
      <canvas className="p3-chart__canvas" />
      <div className="p3-chart__area">{/* only marks out the space the charts may use */}</div>

      <div className="p3-chart__set" data-set="sites">
        <Head title={<>Availability by site, last <span className="p3-chart__days">90</span> days</>} />
        {SITES.map((s, i) => <span key={s} data-k={`site-${i}`} data-a="middle">{s}</span>)}
        {SITES.map((s, i) => <b key={s} data-k={`value-${i}`} data-a="middle-right" />)}
        <p className="p3-chart__status" data-k="status" data-a="above" />
        {['00:00', '02:00', '04:00', '06:00', '08:00'].map((h, i) => (
          <span className="p3-chart__tick" key={h} data-k={`night-${i}`} data-a={i === 0 ? 'left' : i === 4 ? 'right' : 'center'}>{h}</span>
        ))}
      </div>

      <div className="p3-chart__set" data-set="signins">
        <Head title="Sign-ins by hour" keys={[{ look: 'full', text: 'Sign-ins' }, { look: 'line', text: 'Usual level' }]} />
        {SIGNIN_GRID.map((v) => <span className="p3-chart__tick" key={v} data-k={`y-${v}`} data-a="middle-right">{v}</span>)}
        {HOURS.map((h) => <span className="p3-chart__tick" key={h} data-k={`x-${h}`}>{String(h).padStart(2, '0')}:00</span>)}
        <p className="p3-chart__status" data-k="status" />
      </div>

      <div className="p3-chart__set" data-set="cost">
        <Head
          title="Monthly cloud cost, in thousands"
          keys={[{ look: 'full', text: 'In use' }, { look: 'pale', text: 'Not used', k: 'key-unused' }, { look: 'line', text: 'Without changes', k: 'key-before' }]}
        />
        {COST_GRID.map((v) => <span className="p3-chart__tick" key={v} data-k={`y-${v}`} data-a="middle-right">{v}</span>)}
        {MONTHS.map((m, i) => <span className="p3-chart__tick" key={m} data-k={`x-${i}`} data-a="center">{m}</span>)}
        <p className="p3-chart__status" data-k="status" data-a="right" data-tone="ok" />
      </div>

      <div className="p3-chart__set" data-set="sales">
        <Head
          title="Monthly sales, in millions"
          keys={[{ look: 'full', text: 'Sales' }, { look: 'pale', text: 'Expected range', k: 'key-range' }, { look: 'line', text: 'What happened', k: 'key-actual' }]}
        />
        {SALES_GRID.map((v) => <span className="p3-chart__tick" key={v} data-k={`y-${v}`} data-a="middle-right">{v}</span>)}
        {['Last year', 'This year', 'Next year'].map((y, i) => <span className="p3-chart__tick" key={y} data-k={`x-${i}`} data-a="center">{y}</span>)}
        <span className="p3-chart__today" data-k="today" data-a="above-center">Today</span>
      </div>

      <div className="p3-chart__set" data-set="all">
        <Head title="Everything in one view" />
        {[['Managed IT', 'All working'], ['Cloud', `${SAVED} lower`], ['Cybersecurity', 'Blocked'], ['AI & Data', 'On forecast']].map(([name, note], i) => [
          <b key={name} data-k={`name-${i}`}>{name}</b>,
          <span className="p3-chart__note" key={note} data-k={`note-${i}`} data-a="right">{note}</span>,
        ])}
      </div>
    </div>
  );
}
