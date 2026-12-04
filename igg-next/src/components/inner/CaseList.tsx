'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CASE_STUDIES, type CaseService } from '@/content/cases';
import { Arrow } from './icons';

const FILTERS: ('All' | CaseService)[] = ['All', 'Cybersecurity', 'Cloud', 'AI & data governance', 'Managed IT'];

/*
 * The case studies as full-width rows: who and what on the left, the figures in ruled cells on the right
 * (after Linear's customer list). Text tabs filter by service; a tab with nothing in it is not shown.
 */
export default function CaseList() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const count = (f: (typeof FILTERS)[number]) => (f === 'All' ? CASE_STUDIES.length : CASE_STUDIES.filter((c) => c.services.includes(f)).length);
  const shown = filter === 'All' ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.services.includes(filter));

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter case studies by service">
        {FILTERS.filter((f) => count(f) > 0).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}<sup>{count(f)}</sup>
          </button>
        ))}
      </div>
      <ul className="clist" aria-live="polite">
        {shown.map((c) => (
          <li key={c.slug}>
            <Link className="clist__row" href={`/case-studies/${c.slug}`}>
              <div className="clist__main">
                <span className="meta">{c.client}, {c.industry.toLowerCase()}</span>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
                <span className="more">Read the case study<Arrow /></span>
              </div>
              <dl className="clist__figs">
                {c.metrics.slice(0, 3).map((m) => (
                  <div key={m.label}>
                    <dt>{m.value}</dt>
                    <dd>{m.label}</dd>
                  </div>
                ))}
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
