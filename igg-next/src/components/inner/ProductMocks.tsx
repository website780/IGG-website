/*
 * Product windows for the AI Products page, drawn in HTML so they stay sharp and readable at any size.
 * The content is illustrative: a made-up access review and made-up proposals, no client names.
 * Each window is one image to assistive technology, described by its label.
 */

const Shield = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>
);

/* AI-Genesis answering a question, with what AI-Gate did along the bottom */
export function GenesisWindow() {
  return (
    <div
      className="gwin"
      role="img"
      aria-label="AI-Genesis answering a question about last quarter's access review. AI-Gate applied a read-only policy, masked four account numbers before the model saw them and logged the exchange."
    >
      <div className="gwin__bar">
        <span className="gwin__app">AI-Genesis</span>
        <span className="gwin__gate"><Shield />Governed by AI-Gate</span>
      </div>
      <div className="gwin__body">
        <p className="gwin__msg gwin__msg--user">Summarise the open findings from last quarter&apos;s access review.</p>
        <div className="gwin__msg gwin__msg--ai">
          <p>Three findings are still open, two of them high:</p>
          <ol>
            <li>Shared admin accounts on two payment servers</li>
            <li>Leavers with active VPN access</li>
            <li>MFA not enforced on one vendor portal</li>
          </ol>
          <div className="gwin__src">
            <span>Access review Q3.xlsx</span>
            <span>ITSM tickets</span>
          </div>
        </div>
      </div>
      <ul className="gwin__gov">
        <li><b>Policy</b>Security team, read only</li>
        <li><b>Masked</b>4 account numbers</li>
        <li><b>Logged</b>Audit trail</li>
      </ul>
      <div className="gwin__input">
        <span>Ask about your organisation&apos;s data</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </div>
    </div>
  );
}

/* Smart Search: a question, the documents it found, and the agent's answer with citations */
export function SearchWindow() {
  const results = [
    { src: 'SharePoint', title: 'Managed SOC proposal, retail bank', text: '24x7 monitoring, with two engineers on site during business hours' },
    { src: 'Proposal archive', title: 'Security operations RFP response', text: 'on-site analyst for the first 90 days, then remote' },
    { src: 'OneDrive', title: 'SOC staffing model v4.xlsx', text: 'on-site role priced as a separate line' },
  ];
  return (
    <div
      className="swin"
      role="img"
      aria-label="Smart Search answering which proposals included a 24x7 SOC with on-site engineers, with three matching documents from SharePoint, the proposal archive and OneDrive, and the document agent's summary citing them."
    >
      <div className="swin__query">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
        <span>Which proposals included a 24x7 SOC with on-site engineers?</span>
      </div>
      <div className="swin__grid">
        <ol className="swin__results">
          {results.map((r, i) => (
            <li key={r.title}>
              <span className="swin__src">{i + 1}. {r.src}</span>
              <strong>{r.title}</strong>
              <span className="swin__text">&hellip;{r.text}&hellip;</span>
            </li>
          ))}
        </ol>
        <div className="swin__agent">
          <span className="swin__agent-head">Document agent</span>
          <p>
            Two proposals put engineers on site alongside 24x7 monitoring: the retail bank SOC proposal <sup>1</sup> and
            the RFP response <sup>2</sup>, which limits it to the first 90 days. The staffing model <sup>3</sup> prices the
            on-site role separately.
          </p>
        </div>
      </div>
    </div>
  );
}
