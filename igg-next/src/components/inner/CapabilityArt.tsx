import type { IlCapability } from '@/content/intelligence';

/*
 * Small line drawings of what each Intelligence Layer capability does, in the site's navy and gold.
 * They play once their card is revealed (.is-visible) and hold still for reduced motion. Styles: .cart in pages.css.
 */
export default function CapabilityArt({ id }: { id: IlCapability['id'] }) {
  return (
    <svg className={`cart cart--${id}`} viewBox="0 0 240 110" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {ART[id]}
    </svg>
  );
}

const grid = (
  <g className="cart__grid">
    {[22, 50, 78].map((y) => <line key={y} x1="8" x2="232" y1={y} y2={y} />)}
  </g>
);

const ART: Record<IlCapability['id'], React.ReactNode> = {
  // a metric over time, with the one point that matters picked out
  insights: (
    <>
      {grid}
      <polyline className="cart__line cart__draw" pathLength={1} points="8,78 36,70 62,74 88,60 114,66 140,52 166,58 186,30 210,44 232,38" />
      <line className="cart__mark" x1="186" x2="186" y1="14" y2="96" />
      <circle className="cart__hit" cx="186" cy="30" r="5" />
      <circle className="cart__ring" cx="186" cy="30" r="11" />
    </>
  ),
  // six services in a row, a monitor sweeping across them: one starts to fail (amber), the sweep reaches it,
  // and it is fixed (the tick in its own box) before anything goes down. Fault cell centre: x 139, y 55.
  detect: (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 10 + i * 38;
        const fault = i === 3;
        return (
          <g key={i}>
            <rect className={`cart__cell${fault ? ' cart__cell--fault' : ''}`} x={x} y="40" width="30" height="30" rx="6" />
            <circle className={`cart__dot${fault ? ' cart__dot--fault' : ''}`} cx={x + 15} cy="55" r="3.5" />
          </g>
        );
      })}
      <path className="cart__tick" d="M133 55l4 4 8-8" />
      <line className="cart__sweep" x1="4" x2="4" y1="26" y2="84" />
    </>
  ),
  // history solid, the forecast dashed inside its range, a line for today
  predict: (
    <>
      {grid}
      <polygon className="cart__band" points="140,52 232,22 232,62 140,60" />
      <polyline className="cart__line cart__draw" pathLength={1} points="8,80 30,74 52,77 74,68 96,66 118,60 140,56" />
      <polyline className="cart__line cart__line--gold cart__dash" points="140,56 170,48 200,40 232,42" />
      <line className="cart__mark" x1="140" x2="140" y1="12" y2="98" />
    </>
  ),
  // a scorecard: three measures against their targets
  report: (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${10 + i * 76} 14)`}>
          <rect className="cart__card" width="66" height="82" rx="6" />
          <rect className="cart__bar" x="10" y="54" width="46" height="6" rx="3" />
          <rect className={`cart__fill cart__fill--${i}`} x="10" y="54" width="46" height="6" rx="3" />
          <rect className="cart__num" x="10" y="16" width={[30, 38, 24][i]} height="14" rx="3" />
          <rect className="cart__lbl" x="10" y="38" width="40" height="5" rx="2.5" />
        </g>
      ))}
    </>
  ),
  // a runbook: steps run one after another without anyone pressing a key
  automate: (
    <>
      <line className="cart__base" x1="30" x2="210" y1="55" y2="55" />
      <line className="cart__run" pathLength={1} x1="30" x2="210" y1="55" y2="55" />
      {[30, 90, 150, 210].map((x, i) => (
        <g key={x} className={`cart__step cart__step--${i}`}>
          <circle cx={x} cy="55" r="13" />
          <path d={`M${x - 5} 55l3.5 3.5 6.5-7`} />
        </g>
      ))}
    </>
  ),
};
