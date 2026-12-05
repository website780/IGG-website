// Intelligence Layer page copy, from IGG's old Intelligence Layer page. Headings joined into single
// sentences; the "standard IT" side of the comparison is new copy, written as the opposite of IGG's own lines.

import { heroIntelligenceCity } from './photos';

/* the comparison's four areas, each drawn by AreaIcon in components/inner/icons */
export type AreaIconId = 'infra' | 'security' | 'cloud' | 'reporting';

export const IL_PAGE = {
  /* hero photo by Julio Lopez, free under the Unsplash licence: https://unsplash.com/photos/f1x6BURlxmc */
  hero: { src: heroIntelligenceCity, alt: 'A woman working at her laptop by a high-rise window, the city behind her', pos: '60% 34%' },
  title: "We don't replace your systems, we make them smarter",
  lede: 'A proprietary AI layer above every service we deliver, from managed IT and security to cloud and data.',
  description: 'A proprietary AI overlay that sits above every service we deliver, enriching, automating and elevating managed IT, cybersecurity, cloud and data operations.',
};

/* the first section under the photo: how the layer works, told through one problem at a time. Each example is
   followed across three panels, from what the client's systems report, through what the layer does about it, to what
   the board sees. The figures are illustrations, except the two taken from the case studies (under 15 minutes to
   detect, 31% lower cloud spend) */
export type IlExample = {
  id: AreaIconId;
  area: string;
  name: string;
  /* the left panel: where the signal comes from, a small chart of it, and what it says */
  source: string;
  signal: string;
  chart: { kind: 'line' | 'bars'; points: number[]; limit?: { at: number; label: string } };
  /* the middle panel: what the layer does, in order, and how quickly */
  steps: string[];
  time: string;
  /* the right panel: the result in one figure, and where the board sees it */
  value: string;
  unit: string;
  note: string;
};

export const IL_HOW = {
  id: 'how-it-works',
  title: 'How the Intelligence Layer works',
  copy: 'It sits between the IT services we run for you and the results your board sees. Pick a problem and follow it through.',
  columns: {
    base: { short: 'What you already run', title: 'Your IT services', scope: 'Managed IT, cybersecurity, cloud and data' },
    layer: { short: 'What IGG adds', title: 'IGG Intelligence Layer', scope: 'Insights, prediction, detection and automation' },
    outcome: { short: 'What your board sees', title: 'Business outcomes', scope: 'KRA-aligned results and CXO reporting' },
  },
  examples: [
    {
      id: 'infra',
      area: 'Infrastructure',
      name: 'A server running out of space',
      source: 'SQL-PROD-04, data drive',
      signal: 'Disk 91% full and rising about 2% a day',
      chart: { kind: 'line', points: [0.34, 0.38, 0.43, 0.46, 0.51, 0.55, 0.6, 0.64, 0.7, 0.74, 0.79, 0.85, 0.91], limit: { at: 1, label: 'Full' } },
      steps: ['Spots the steady rise in 30 days of storage data', 'Predicts the drive will be full in 4 days', 'Adds space overnight and records the change'],
      time: 'Fixed in 6 minutes, with no one woken up',
      value: '0 min',
      unit: 'of downtime for your users',
      note: 'Shown as an outage avoided in your monthly report',
    },
    {
      id: 'security',
      area: 'Security',
      name: 'A sign-in attack at 3am',
      source: 'VPN gateway, sign-in log',
      signal: '340 failed sign-ins from one address in 10 minutes',
      chart: { kind: 'line', points: [0.1, 0.12, 0.09, 0.11, 0.1, 0.13, 0.11, 0.14, 0.34, 0.71, 0.93, 0.86, 0.9] },
      steps: ['Matches the pattern to a known password attack', 'Blocks the address and locks the targeted account', 'Opens an incident with the evidence attached'],
      time: 'Contained in 11 minutes, day or night',
      value: '< 15 min',
      unit: 'to detect and contain a threat',
      note: 'Audit trail ready for your compliance review',
    },
    {
      id: 'cloud',
      area: 'Cloud',
      name: 'A cloud bill that keeps growing',
      source: 'Azure and AWS billing',
      signal: 'Spend up 22% this quarter, with 14 servers idle every night',
      chart: { kind: 'line', points: [0.3, 0.33, 0.32, 0.42, 0.44, 0.43, 0.54, 0.57, 0.56, 0.68, 0.71, 0.7, 0.82], limit: { at: 0.6, label: 'Budget' } },
      steps: ['Matches spend to real usage, server by server', 'Finds machines that are idle or larger than needed', 'Resizes them and switches them off at night'],
      time: 'Checked every day, not at the end of the quarter',
      value: '31%',
      unit: 'lower cloud spend',
      note: 'Tracked against budget on your CXO scorecard',
    },
    {
      id: 'reporting',
      area: 'Reporting',
      name: 'The monthly board report',
      source: 'Tickets, SLAs and costs',
      signal: '4,800 tickets and 37 SLA reports that only IT reads',
      chart: { kind: 'bars', points: [0.42, 0.7, 0.5, 0.88, 0.36, 0.62, 0.8, 0.46, 0.74, 0.56, 0.94, 0.5, 0.66] },
      steps: ['Groups every ticket and cost by business service', 'Turns them into uptime, risk and cost trends', 'Writes the summary in plain business language'],
      time: 'Ready on the first working day of each month',
      value: '1 page',
      unit: 'board-ready scorecard',
      note: "Measured against each executive's KRAs",
    },
  ] as IlExample[],
};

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
      topic: 'Infrastructure', icon: 'infra',
      standard: 'A ticket is raised once users notice something is down.',
      igg: 'AI detects, diagnoses and resolves issues autonomously, before users are ever impacted.',
    },
    {
      topic: 'Security', icon: 'security',
      standard: 'Alerts are triaged after they arrive, and compliance is checked at audit time.',
      igg: 'Threats are neutralised before they become incidents, and compliance is maintained continuously.',
    },
    {
      topic: 'Cloud', icon: 'cloud',
      standard: 'Cost and performance are reviewed at the end of the month.',
      igg: 'Real-time cost, performance and risk management, aligned to your business KPIs.',
    },
    {
      topic: 'Reporting', icon: 'reporting',
      standard: 'SLA and ticket counts that only IT reads.',
      igg: 'Board-ready dashboards and KRA-aligned scorecards built for the C-suite.',
    },
  ] as { topic: string; icon: AreaIconId; standard: string; igg: string }[],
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
  copy: 'No rip-and-replace, and no disruption to the systems you rely on.',
  button: { label: 'Start a conversation', href: '/contact' },
};
