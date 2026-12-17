import Link from 'next/link';
import Photo from '@/components/Photo';
import { FRONT_INDUSTRIES, type IndustryIcon } from '@/content/front';
import {
  industryBank, industryFactory, industryFinance, industryGovernment, industryHealth, industryLogistics,
  industryProfessional, industryProperty, industryRetail, type Photo as PhotoData,
} from '@/content/photos';

/*
 * The sectors IGG works in, with the main homepage's words, in a design of its own (the main homepage shows nine icon
 * tiles on a dark ground with turning rings, and this page's partners already use that ground). Here: white, the
 * heading and link above, then a slow, endless row of tall photo cards, one per sector, each with a dark fade from the
 * bottom, its icon on a white disc and its name. The row stops under the pointer; with reduced motion it stands still
 * and scrolls by hand. The cards are drawn twice so the row can loop; screen readers get the first set only.
 */

/* the main homepage's icons for the nine sectors, drawn here in the logo purple only (brand colours, the user) */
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

/* the photo for each sector: free Unsplash photos, kept in src/assets/photos (pos keeps the subject in the crop) */
const PHOTOS: Record<IndustryIcon, { photo: PhotoData; pos: string }> = {
  bank: { photo: industryBank, pos: '40% 50%' }, // https://unsplash.com/photos/714uXLBwczM: a classical bank front
  finance: { photo: industryFinance, pos: '62% 40%' }, // https://unsplash.com/photos/N4AK7Vy1McM: an analyst at his desk
  professional: { photo: industryProfessional, pos: '50% 50%' }, // https://unsplash.com/photos/T74mVg__F_k: a team at a board
  government: { photo: industryGovernment, pos: '60% 50%' }, // https://unsplash.com/photos/u_cZsHN21zo: a government building
  health: { photo: industryHealth, pos: '50% 35%' }, // https://unsplash.com/photos/X_tBkG0U9yM: a doctor showing scans on a tablet
  factory: { photo: industryFactory, pos: '50% 35%' }, // https://unsplash.com/photos/fr5h_07OrPI: an engineer with a laptop on a factory floor
  retail: { photo: industryRetail, pos: '60% 50%' }, // https://unsplash.com/photos/4BSmVhI8uKM: staff checking shelves in a store
  logistics: { photo: industryLogistics, pos: '50% 55%' }, // https://unsplash.com/photos/SoiVEdJKzhY: a worker with a tablet in a warehouse aisle
  property: { photo: industryProperty, pos: '55% 50%' }, // https://unsplash.com/photos/ebX48-W5fMU: curved glass offices
};

function Cards({ copy }: { copy?: boolean }) {
  return (
    <>
      {FRONT_INDUSTRIES.items.map((t) => {
        const p = PHOTOS[t.icon];
        return (
          <li key={t.icon} className="p2-ir__card" aria-hidden={copy || undefined}>
            <Photo photo={p.photo} pos={p.pos} alt="" fill sizes="(max-width: 600px) 240px, 300px" />
            <div className="p2-ir__name">
              <span className="p2-ir__icon">
                <svg viewBox="0 0 48 48" aria-hidden="true">{ICONS[t.icon]}</svg>
              </span>
              <span>{t.name}</span>
            </div>
          </li>
        );
      })}
    </>
  );
}

export default function IndustryReel() {
  return (
    <section className="p2-ir" data-theme="light" aria-labelledby="ir-title">
      <div className="p2-wrap p2-ir__head">
        <div className="reveal">
          <h2 className="p2-section-title" id="ir-title">{FRONT_INDUSTRIES.title}</h2>
          <p>{FRONT_INDUSTRIES.copy}</p>
        </div>
        <div className="reveal" style={{ '--d': '120ms' } as React.CSSProperties}>
          <Link className="p2-btn p2-btn--gold" href={FRONT_INDUSTRIES.link.href}>
            {FRONT_INDUSTRIES.link.label}
            <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
      <div className="p2-ir__reel reveal">
        <ul className="p2-ir__track">
          <Cards />
          <Cards copy />
        </ul>
      </div>
    </section>
  );
}
