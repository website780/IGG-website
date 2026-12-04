'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatDate } from '@/content/cases';
import { ARTICLES, type Topic } from '@/content/insights';
import { Arrow } from './icons';

const FILTERS: ('All' | Topic)[] = ['All', 'Cybersecurity', 'Intelligence Layer', 'Operations'];

/*
 * The articles as an editorial list: the date in its own column, the title and standfirst, the topics.
 * Text tabs filter by topic. Newest first.
 */
export default function InsightList() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const sorted = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
  const count = (f: (typeof FILTERS)[number]) => (f === 'All' ? sorted.length : sorted.filter((a) => a.topics.includes(f)).length);
  const shown = filter === 'All' ? sorted : sorted.filter((a) => a.topics.includes(filter));

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter insights by topic">
        {FILTERS.filter((f) => count(f) > 0).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}<sup>{count(f)}</sup>
          </button>
        ))}
      </div>
      <ul className="ilist" aria-live="polite">
        {shown.map((a) => (
          <li key={a.slug}>
            <Link className="ilist__row" href={`/insights/${a.slug}`}>
              <time className="ilist__date" dateTime={a.date}>{formatDate(a.date)}</time>
              <div className="ilist__main">
                <h3>{a.title}</h3>
                <p>{a.dek}</p>
                <span className="more">Read the article<Arrow /></span>
              </div>
              <span className="ilist__topics">{a.topics.join(', ')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
