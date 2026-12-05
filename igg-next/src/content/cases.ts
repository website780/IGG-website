// Case studies, from IGG's old case study pages (read 4 Dec 2026). The text is IGG's; only headings were
// joined into sentences. Slugs are kept so existing links keep working.

import type { HeroImage } from '@/components/inner/PageHero';
import { heroCaseSoc, heroCaseGovernance, heroCaseFinops, heroCaseStudies } from './photos';

export type CaseService = 'Cybersecurity' | 'Managed IT' | 'Cloud' | 'AI & data governance';

export const SERVICE_LINKS: Record<CaseService, { label: string; href: string }> = {
  Cybersecurity: { label: 'Cybersecurity', href: '/services#cybersecurity' },
  'Managed IT': { label: 'Managed IT and network services', href: '/services#managed-it' },
  Cloud: { label: 'Cloud services', href: '/services#cloud' },
  'AI & data governance': { label: 'AI and data governance', href: '/services#ai-data' },
};

export type CaseStudy = {
  slug: string;
  client: string;
  industry: string;
  region: string;
  title: string;
  /** the hero photo (free under the Unsplash licence) */
  hero: HeroImage;
  summary: string;
  author: { name: string; role: string };
  /** ISO date */
  date: string;
  services: CaseService[];
  metrics: { value: string; label: string }[];
  challenge: string[];
  did: { intro: string[]; phases?: { title: string; text: string; list: string[]; after: string }[] };
  outcome: { intro?: string; list?: string[]; items?: { title: string; text: string }[] };
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'gcc-digital-bank-soc',
    hero: { src: heroCaseSoc, alt: 'Three colleagues in a meeting by a bright window' }, // Vitaly Gariev: https://unsplash.com/photos/KDWgcgMFFVI
    client: 'A GCC digital bank',
    industry: 'Financial services',
    region: 'UAE',
    title: 'Standing up a 24x7 SOC for a GCC digital bank',
    summary: 'From no security operations function to a certified, 24x7 SOC with predictive threat detection in under four months.',
    // named "Gorbachev Anthony" on the old About page: confirm the order with IGG
    author: { name: 'Anthony Gorbachev', role: 'Chief Technology Officer' },
    date: '2026-09-16',
    services: ['Cybersecurity', 'Managed IT'],
    metrics: [
      { value: '< 15 min', label: 'Mean time to detect' },
      { value: '24x7', label: 'Monitored coverage' },
      { value: '0', label: 'Missed critical alerts since go-live' },
    ],
    challenge: [
      'The bank was launching new products faster than its security team could review them. Alerts from a dozen tools landed in inboxes, response times were measured in days, and the regulator expected evidence of continuous monitoring.',
    ],
    did: {
      intro: [
        'IGG deployed SOC-as-a-Service on a Zero Trust architecture: SIEM/SOAR consolidation, EDR across every endpoint, identity and access hardening, and the IGG Intelligence Layer correlating signals across cloud, network and endpoints.',
      ],
    },
    outcome: {
      list: [
        'Mean time to detect reduced from days to minutes',
        'Continuous compliance evidence for the regulator',
        'Named engineers on a 24x7 rota with monthly executive reporting',
      ],
    },
  },
  {
    slug: 'case-study-mu327j0w',
    hero: { src: heroCaseGovernance, alt: 'A senior manager going through papers at his desk', pos: 'center 18%' }, // Vitaly Gariev: https://unsplash.com/photos/Z6ogoeso9BI
    client: 'A Dubai-based digital bank',
    industry: 'Banking',
    region: 'UAE',
    title: 'Turning regulatory expectations into trusted data',
    summary: 'A CBUAE-aligned data governance framework spanning data ownership, quality, lineage, classification and regulatory controls, implemented end-to-end by IGG.',
    author: { name: 'Aliasgar Rajkotwala', role: 'Co-founder and CEO' },
    date: '2026-09-16',
    services: ['AI & data governance'],
    metrics: [
      { value: '100%', label: 'Critical data domains under governance' },
      // the old page's summary says 50+ controls and its figures say 40+: confirm with IGG
      { value: '40+', label: 'Data governance controls established' },
      { value: 'End-to-end', label: 'Framework designed, implemented and operationalised' },
      { value: '5+', label: 'Core governance capabilities established' },
    ],
    challenge: [
      'As a rapidly growing digital bank, the client was operating in an environment where data had become central to every critical business function, from customer onboarding and credit decisions to regulatory reporting, risk management, fraud monitoring and business intelligence.',
      'With increasing regulatory expectations under the Central Bank of the UAE (CBUAE), the bank needed to move beyond fragmented data management practices and establish a structured, enterprise-wide approach to data governance.',
      'The challenge was not simply to create policies. The bank needed a practical governance framework that could operate within the business, clearly establish accountability for data, improve data quality and traceability, strengthen controls, and create a sustainable foundation for regulatory compliance and future data-driven growth.',
      'The bank engaged IGG Technology to anchor the initiative end-to-end, from conceptualisation and regulatory alignment through framework design, implementation and operationalisation.',
    ],
    did: {
      intro: [
        'IGG approached the engagement as a business transformation and operating-model initiative, rather than a documentation exercise.',
        'The objective was to create a governance framework that connected people, processes, policies, technology and accountability into one integrated model.',
      ],
      phases: [
        {
          title: 'Assess: establishing the current state',
          text: "IGG began with a comprehensive assessment of the bank's existing data environment and governance maturity. This included:",
          list: [
            'Existing data management and governance practices',
            'Regulatory and compliance requirements',
            'Data ownership and accountability structures',
            'Critical data domains and information assets',
            'Existing data quality controls',
            'Data flows and lineage across critical systems',
            'Reporting and regulatory data dependencies',
            'Technology and tooling landscape',
            'Gaps across policy, process, people and controls',
          ],
          after: 'The assessment established a clear current-state maturity baseline and identified the priority areas requiring intervention.',
        },
      ],
    },
    outcome: {
      intro: 'Through the engagement, IGG helped the digital bank establish a structured, enterprise-wide data governance capability aligned with its regulatory obligations and business objectives.',
      items: [
        { title: 'Stronger regulatory readiness', text: 'A structured governance framework mapped to applicable CBUAE expectations, providing clearer evidence of governance, accountability and control.' },
        { title: 'Clear data accountability', text: 'Defined ownership and stewardship across critical data domains, reducing ambiguity around who is responsible for data.' },
        { title: 'Improved data quality', text: 'Measurable data quality rules, ownership and remediation mechanisms for critical information.' },
        { title: 'Greater data transparency', text: 'Improved visibility into critical data assets, metadata, flows and lineage across the enterprise.' },
        { title: 'Stronger control environment', text: 'Data governance integrated with security, access, privacy, risk and compliance processes.' },
        { title: 'Repeatable governance processes', text: 'Governance moved from ad-hoc interventions to standardised, repeatable and measurable processes.' },
        { title: 'A scalable foundation', text: "A governance architecture capable of supporting the bank's continued growth, new products, evolving regulatory requirements and increasing reliance on analytics and AI." },
      ],
    },
  },
  {
    slug: 'multi-cloud-finops',
    hero: { src: heroCaseFinops, alt: 'A woman presenting a graph to colleagues' }, // Vitaly Gariev: https://unsplash.com/photos/LzBMjkvZfh8
    client: 'A professional services group',
    industry: 'Professional services',
    region: 'UAE',
    title: 'Cutting multi-cloud spend while raising the security posture',
    summary: 'A governed landing-zone redesign across Azure and AWS, with FinOps built into operations.',
    author: { name: 'Aliasgar Rajkotwala', role: 'Co-founder and CEO' },
    date: '2026-09-16',
    services: ['Cloud', 'Cybersecurity'],
    metrics: [
      { value: '31%', label: 'Cloud spend reduced' },
      { value: '100%', label: 'Workloads under policy' },
      { value: 'Monthly', label: 'CXO scorecards' },
    ],
    challenge: [
      'Cloud accounts had grown organically across teams. Costs rose every quarter, and nobody could say with confidence which workloads were compliant.',
    ],
    did: {
      intro: [
        'IGG rebuilt landing zones with guardrails, introduced tagging and budget policies, migrated stragglers, and put the Intelligence Layer on cost, performance and risk telemetry with monthly CXO scorecards.',
      ],
    },
    outcome: {
      list: [
        'Consolidated accounts under one governance model',
        'Real-time cost and posture visibility',
        'Audit-ready evidence for every workload',
      ],
    },
  },
];

export const caseBySlug = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);

export const CASES_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/eb5nX6G1sk0 */
  hero: { src: heroCaseStudies, alt: 'A man taking colleagues through results on a large screen', pos: '62% 8%' },
  title: 'Outcomes our clients can point to',
  lede: 'The numbers our engagements changed, anonymised where required and measured always.',
  description: 'How IGG engagements changed the numbers that matter: anonymised where required, measured always.',
  listTitle: 'Every engagement, with the numbers',
};

export const CASES_CTA = {
  title: 'Talk to the engineers behind these results',
  copy: 'Tell us about your environment. A member of our leadership team will respond within one business day.',
  button: { label: 'Discuss a similar engagement', href: '/contact' },
};

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
