import Link from 'next/link';
import { FRONT_INDUSTRIES, type IndustryIcon } from '@/content/front';

/*
 * The sectors IGG works in: a very large heading on the left and nine tiles on the right, on near-black. Each icon
 * is solid, in its own two colours (--a and --b, set per tile in front.css); the paler parts use .s.
 */
const ICONS: Record<IndustryIcon, React.ReactNode> = {
  bank: <><path d="M24 4 44 15v5H4v-5z" /><path className="s" d="M8 23h6v14H8zM21 23h6v14h-6zM34 23h6v14h-6z" /><path d="M4 39h40v5H4z" /></>,
  finance: <><path d="M6 12a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v3H6z" /><path d="M6 19h36v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" /><path className="k" d="M12 30h9v4h-9z" /><circle className="s" cx="35" cy="35" r="10" /><path className="k" d="M33.4 29.5h3.2v4h4v3.2h-4v4h-3.2v-4h-4v-3.2h4z" /></>,
  professional: <><path className="s" d="M17 13V9a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4h-4V9h-6v4z" /><path d="M8 13h32a4 4 0 0 1 4 4v8l-16 4v-2h-8v2L4 25v-8a4 4 0 0 1 4-4z" /><path d="M4 29l16 4v2h8v-2l16-4v10a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" /></>,
  government: <><path className="s" d="M23 3h2v5h9l-3 3 3 3h-9v3h-2z" /><path d="M10 28a14 12 0 0 1 28 0z" /><path className="s" d="M9 31h5v8H9zM18 31h4v8h-4zM26 31h4v8h-4zM34 31h5v8h-5z" /><path d="M5 41h38v4H5z" /></>,
  health: <><path d="M24 43S5 32 5 18.5A10.5 10.5 0 0 1 24 12.3 10.5 10.5 0 0 1 43 18.5C43 32 24 43 24 43z" /><path className="k" d="M21 17h6v5.5h5.5v6H27V34h-6v-5.5h-5.5v-6H21z" /></>,
  factory: <><path className="s" d="M32 5h6l2 18H30z" /><path d="M5 22l12-8v8l12-8v9h14v20H5z" /><path className="k" d="M11 30h6v6h-6zM21 30h6v6h-6zM31 30h6v6h-6z" /></>,
  retail: <><path className="s" d="M16 16v-3a8 8 0 0 1 16 0v3h-4v-3a4 4 0 0 0-8 0v3z" /><path d="M8 15h32l3 25a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" /><path className="k" d="M16 21h4a4 4 0 0 0 8 0h4a8 8 0 0 1-16 0z" /></>,
  logistics: <><path d="M3 11h26v24H3z" /><path className="s" d="M31 18h8l6 8v9H31z" /><path className="k" d="M34 21h4l3.5 5H34z" /><circle className="w" cx="13" cy="36" r="6" /><circle className="w" cx="36" cy="36" r="6" /></>,
  property: <><path d="M6 8l18-5v41H6z" /><path className="s" d="M27 17l15 4v23H27z" /><path className="k" d="M11 14h3.5v4H11zM17 12.5h3.5v5.5H17zM11 22h3.5v4H11zM17 22h3.5v4H17zM11 30h3.5v4H11zM17 30h3.5v4H17zM32 26h5v4h-5zM32 34h5v4h-5z" /></>,
};

export default function Industries() {
  return (
    <section className="ind" aria-labelledby="ind-title">
      {/* wide rings that turn slowly behind the heading */}
      <svg className="ind__rings" viewBox="-400 -400 800 800" aria-hidden="true">
        <defs>
          <linearGradient id="ind-r1"><stop stopColor="#9354cd" /><stop offset="1" stopColor="#9354cd" stopOpacity="0" /></linearGradient>
          <linearGradient id="ind-r2"><stop stopColor="#2fb8ff" /><stop offset="1" stopColor="#2fb8ff" stopOpacity="0" /></linearGradient>
          <linearGradient id="ind-r3"><stop stopColor="#ff5c9a" /><stop offset="1" stopColor="#ff5c9a" stopOpacity="0" /></linearGradient>
        </defs>
        <g fill="none" strokeLinecap="round">
          <circle stroke="url(#ind-r1)" strokeWidth="26" r="150" />
          <circle stroke="url(#ind-r2)" strokeWidth="18" r="224" />
          <circle stroke="url(#ind-r3)" strokeWidth="12" r="290" />
          <circle stroke="url(#ind-r1)" strokeWidth="7" r="350" />
        </g>
      </svg>
      <div className="wrap ind__wrap">
        <div className="ind__head">
          <h2 className="front-title reveal" id="ind-title">{FRONT_INDUSTRIES.title}</h2>
          <p className="reveal">{FRONT_INDUSTRIES.copy}</p>
          <div className="reveal">
            <Link className="btn ind__btn" href={FRONT_INDUSTRIES.link.href}>
              {FRONT_INDUSTRIES.link.label}
              <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>
        <ul className="ind__grid">
          {FRONT_INDUSTRIES.items.map((t) => (
            <li key={t.icon} className={`reveal ind__tile ind__tile--${t.icon}`}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <defs><linearGradient id={`ind-${t.icon}`} x1="0" y1="0" x2="1" y2="1"><stop className="a" /><stop className="b" offset="1" /></linearGradient></defs>
                <g fill={`url(#ind-${t.icon})`}>{ICONS[t.icon]}</g>
              </svg>
              <span>{t.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
