import Link from 'next/link';
import LineLink from '@/components/ui/LineLink';
import { CASES } from '@/content/home';

/* One featured engagement in full (dark), the others as compact rows led by their headline number. */
export default function CaseStudies() {
  const [lead, ...rest] = CASES;
  return (
    <section className="cases section--light" data-theme="light" aria-labelledby="cases-title">
      <div className="wrap">
        <div className="section-head section-head--split reveal">
          <div>
            <p className="eyebrow eyebrow--dark">Case studies</p>
            <h2 id="cases-title">Outcomes our clients can point to.</h2>
          </div>
          <div>
            <p>Anonymised where required, measured always. How IGG engagements changed the numbers that matter.</p>
            <LineLink href="/case-studies">All case studies</LineLink>
          </div>
        </div>
        <div className="cases__grid">
          <Link className="case-lead reveal" href={lead.href}>
            <div className="case-lead__glow" aria-hidden="true" />
            <p className="case__sector">{lead.sector}</p>
            <h3>{lead.title}</h3>
            <p className="case__sum">{lead.summary}</p>
            <dl className="case-lead__metrics">
              {lead.metrics.map((m) => <div key={m.label}><dt>{m.value}</dt><dd>{m.label}</dd></div>)}
            </dl>
            <span className="case__more">Read the case study</span>
          </Link>
          <div className="case-list">
            {rest.map((c) => (
              <Link className="case-row reveal" href={c.href} key={c.href}>
                <p className="case__sector">{c.sector}</p>
                <h3>{c.title}</h3>
                <p className="case__sum">{c.summary}</p>
                <dl className="case-row__metric">
                  <dt>{c.metrics[0].value}</dt>
                  <dd>{c.metrics[0].label}</dd>
                </dl>
                <span className="case__more">Read the case study</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
