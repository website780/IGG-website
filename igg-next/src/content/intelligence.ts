// Intelligence Layer page copy, from IGG's old Intelligence Layer page. Headings joined into single
// sentences; the "standard IT" side of the comparison is new copy, written as the opposite of IGG's own lines.

export const IL_PAGE = {
  title: "We don't replace your systems, we make them smarter",
  lede: 'A proprietary AI overlay that sits above every service we deliver, enriching, automating and elevating managed IT, cybersecurity, cloud and data operations.',
};

/* the three layers, top to bottom, as the 3D stack draws them */
export type IlLayer = { id: string; title: string; tab: string; tabShort: string; short: string; text: string; items: { label: string; href?: string }[] };

export const IL_LAYERS: IlLayer[] = [
  {
    id: 'outcomes',
    title: 'Business outcomes',
    tab: 'Business outcomes',
    tabShort: 'Outcomes',
    short: 'What the board sees',
    text: 'Results measured against your KRAs, reported to the C-suite and used to make strategic decisions.',
    items: [{ label: 'KRA-aligned results' }, { label: 'CXO reporting' }, { label: 'Strategic decisions' }],
  },
  {
    id: 'layer',
    title: 'IGG AI Intelligence Layer',
    tab: 'Intelligence Layer',
    tabShort: 'Intelligence Layer',
    short: 'What IGG adds',
    text: 'Proprietary AI over every service: it reads the telemetry, predicts what happens next and acts before anyone has to.',
    items: [
      { label: 'Insights' }, { label: 'Automation' }, { label: 'Predictive analytics' },
      { label: 'Proactive detection' }, { label: 'Executive reporting' },
    ],
  },
  {
    id: 'base',
    title: 'Base IT services',
    tab: 'Base IT services',
    tabShort: 'Base IT',
    short: 'What you already run',
    text: 'The managed services IGG runs for you, or the estate you run today. The layer works on top of either.',
    items: [
      { label: 'Managed IT', href: '/services#managed-it' },
      { label: 'Cybersecurity', href: '/services#cybersecurity' },
      { label: 'Cloud services', href: '/services#cloud' },
      { label: 'AI & data governance', href: '/services#ai-data' },
    ],
  },
];

/* the layer selected when the page opens */
export const IL_DEFAULT = 1;

export const IL_DIFFERENCE = {
  id: 'difference',
  title: 'The intelligence layer no standard IT provider offers',
  copy: 'Where other vendors stop at delivery, IGG adds a proprietary intelligence overlay, transforming standard IT operations into a proactive, insight-driven engine aligned to business outcomes.',
  principles: [
    'Enhance your current ecosystem, with no rip-and-replace',
    'Add AI-powered visibility across every layer',
    'Deliver CXO-aligned reporting and outcomes',
    'Accelerate decision-making at every level',
  ],
  compareHead: { topic: 'Where it shows', standard: 'Standard IT service', igg: 'With the Intelligence Layer' },
  compare: [
    {
      topic: 'Infrastructure',
      standard: 'A ticket is raised once users notice something is down.',
      igg: 'AI detects, diagnoses and resolves issues autonomously, before users are ever impacted.',
    },
    {
      topic: 'Security',
      standard: 'Alerts are triaged after they arrive, and compliance is checked at audit time.',
      igg: 'Threats are neutralised before they become incidents, and compliance is maintained continuously.',
    },
    {
      topic: 'Cloud',
      standard: 'Cost and performance are reviewed at the end of the month.',
      igg: 'Real-time cost, performance and risk management, aligned to your business KPIs.',
    },
    {
      topic: 'Reporting',
      standard: 'SLA and ticket counts that only IT reads.',
      igg: 'Board-ready dashboards and KRA-aligned scorecards built for the C-suite.',
    },
  ],
};

export type IlCapability = { id: 'insights' | 'detect' | 'predict' | 'report' | 'automate'; title: string; text: string };

export const IL_CAPABILITIES = {
  id: 'capabilities',
  title: 'Five capabilities, running above every service',
  copy: 'The same layer works across managed IT, cybersecurity, cloud and data, so what it learns in one place improves the others.',
  items: [
    { id: 'insights', title: 'AI-driven insights', text: 'Continuous analysis surfaces trends, anomalies and strategic signals before they escalate.' },
    { id: 'detect', title: 'Proactive issue detection', text: 'Incidents identified and resolved autonomously before they impact productivity or SLAs.' },
    { id: 'predict', title: 'Predictive analytics', text: 'Forward-looking models anticipate capacity, risk and performance inflection points.' },
    { id: 'report', title: 'Executive-level reporting', text: 'Board-ready dashboards and KRA-aligned scorecards built for C-suite consumption.' },
    { id: 'automate', title: 'Automation-led operations', text: 'Reduced manual intervention, faster resolution and consistent operational excellence at scale.' },
  ] as IlCapability[],
};

export const IL_PROOF = {
  id: 'in-practice',
  title: 'The layer at work in client estates',
  items: [
    {
      href: '/case-studies/gcc-digital-bank-soc',
      sector: 'GCC digital bank',
      title: 'Correlating signals across cloud, network and endpoints for a 24x7 SOC',
      metric: { value: '< 15 min', label: 'Mean time to detect, down from days' },
    },
    {
      href: '/case-studies/multi-cloud-finops',
      sector: 'Professional services group, UAE',
      title: 'Watching cost, performance and risk across Azure and AWS, with monthly CXO scorecards',
      metric: { value: '31%', label: 'Lower cloud spend' },
    },
  ],
};

export const IL_CTA = {
  title: 'Add intelligence to what you already run',
  copy: 'No rip-and-replace. No disruption.',
  button: { label: 'Start a conversation', href: '/contact' },
};
