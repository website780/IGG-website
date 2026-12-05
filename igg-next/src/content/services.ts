// Services page copy. The service lists and practice areas are IGG's own, from the old services page;
// headings joined into single sentences, spelling made consistent (British), lists left as IGG wrote them.

import type { PillarId } from '@/content/home';
import { heroServices } from './photos';

export const SERVICES_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/CXxH2EiX760 */
  hero: { src: heroServices, alt: 'People at work at their desks in a bright open-plan office' },
  title: 'Standard services that deliver extraordinary outcomes',
  lede: 'Each one runs with our AI Intelligence Layer above it, turning routine operations into an advantage.',
  description: 'Every service IGG delivers is powered by our proprietary AI Intelligence Layer, turning routine operations into a strategic advantage for your enterprise.',
};

export type ServicePillar = {
  /** the anchor the header menu, footer and homepage already link to */
  anchor: string;
  art: PillarId;
  title: string;
  /** label in the section bar */
  nav: string;
  /** one line for the hero's index */
  intro: string;
  items: string[];
  /** what the Intelligence Layer adds to this service (its three outcomes and one capability, from IGG's page) */
  layer: { title: string; text: string };
  story: { href: string; title: string };
};

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    anchor: 'managed-it',
    art: 'managed',
    title: 'Managed IT & Network Services',
    nav: 'Managed IT',
    intro: 'We run the network, infrastructure and endpoints your business depends on, with a 24/7 service desk and disciplined patch and change control.',
    items: ['Network monitoring & management', 'Infrastructure management', 'Endpoint management', '24/7 service desk & support', 'Patch & change management'],
    layer: { title: 'Self-healing infrastructure', text: 'AI detects, diagnoses and resolves issues autonomously, before users are ever impacted.' },
    story: { href: '/case-studies/gcc-digital-bank-soc', title: 'Standing up a 24x7 SOC for a GCC digital bank' },
  },
  {
    anchor: 'cybersecurity',
    art: 'security',
    title: 'Cybersecurity',
    nav: 'Cybersecurity',
    intro: 'Threat detection and response from our 24x7 SOC, with vulnerability, identity and compliance management built on a Zero Trust architecture.',
    items: ['Threat detection & response', 'Vulnerability management', 'SOC-as-a-Service', 'Compliance & risk support', 'Identity & access management'],
    layer: { title: 'Predictive security posture', text: 'Threats are neutralised before they become incidents, and compliance is maintained continuously.' },
    story: { href: '/case-studies/gcc-digital-bank-soc', title: 'Standing up a 24x7 SOC for a GCC digital bank' },
  },
  {
    anchor: 'cloud',
    art: 'cloud',
    title: 'Cloud Services',
    nav: 'Cloud',
    intro: 'Migration, cost optimisation, security and day-to-day operations across Azure, AWS and Google Cloud, on a multi-cloud strategy that fits the business.',
    items: ['Cloud migration & modernisation', 'Cost optimisation', 'Cloud security & governance', 'Managed cloud operations', 'Multi-cloud strategy'],
    layer: { title: 'Optimised cloud intelligence', text: 'Real-time cost, performance and risk management, aligned to your business KPIs.' },
    story: { href: '/case-studies/multi-cloud-finops', title: 'Cutting multi-cloud spend while raising the security posture' },
  },
  {
    anchor: 'ai-data',
    art: 'data',
    title: 'AI & Data Engineering and Governance',
    nav: 'AI & Data',
    intro: 'AI strategy and responsible model governance, built on data platforms whose quality, lineage and privacy you can evidence to a regulator.',
    items: [
      'AI strategy & adoption roadmaps',
      'Responsible AI & model governance',
      'AI-ready data platforms',
      'Privacy & regulatory compliance',
      'Data quality, lineage & stewardship',
      'Data pipelines, harmonisation & visualisation',
    ],
    layer: { title: 'AI-driven insights', text: 'Continuous analysis surfaces trends, anomalies and strategic signals before they escalate.' },
    story: { href: '/case-studies/case-study-mu327j0w', title: 'Turning regulatory expectations into trusted data' },
  },
];

export const PRACTICE = {
  anchor: 'practice-areas',
  nav: 'Practice areas',
  title: 'End-to-end ownership of your enterprise technology estate',
  copy: 'From workplace to data centre to cloud, IGG operates the full stack with 24x7 monitoring, analytics-driven management and AI Ops built in.',
  areas: [
    {
      title: 'Enterprise IT & Managed Services',
      scope: 'Workplace, infrastructure, network and IT operations',
      items: [
        '24x7 continuous monitoring of every connected asset',
        'Analytics-driven management with IT health dashboards',
        'Infrastructure management across endpoints, cloud, security appliances, network and wireless',
        'AI Ops for anomaly detection and preventive maintenance',
        'Global IT asset lifecycle solutions',
        'AI-enabled ITSM tooling',
      ],
    },
    {
      title: 'Enterprise Applications & Integration',
      scope: 'Application management, API and system integration, modernisation',
      items: ['Application lifecycle management', 'API and system integration', 'Legacy modernisation', 'Workflow automation'],
    },
    {
      title: 'Cloud & Infrastructure Modernisation',
      scope: 'Hybrid cloud, migration, DevOps and FinOps',
      items: ['Cloud advisory & architecture design', 'Cloud migration & implementation', 'Cloud optimisation and FinOps', 'Cloud security & governance', 'Platform modernisation'],
    },
    {
      title: 'Business Continuity & Resilience',
      scope: 'Disaster recovery, backup, high availability and incident response',
      items: ['Disaster recovery design & drills', 'Backup and immutable storage', 'High availability architectures', 'Incident response runbooks'],
    },
    {
      title: 'Cybersecurity & Zero Trust',
      scope: 'SASE, XDR, IAM, DLP and compliance',
      items: ['Zero Trust security', 'Endpoint, network & cloud security', 'Data protection & DLP', 'SIEM / SOAR', 'Application & API security', 'Security consulting & auditing'],
    },
    {
      title: 'Digital Workplace & Employee Experience',
      scope: 'Microsoft 365, endpoint management, collaboration and service experience',
      items: ['Workplace modernisation', 'Asset and licence management', 'AI tools for end users', 'Communication & collaboration', 'Microsoft 365 / Google Workspace solutions', 'Mobility and security'],
    },
    {
      title: 'Data Engineering & Governance',
      scope: 'Data lake, data harmonisation and data governance',
      items: [
        'Data lake & lakehouse engineering',
        'Data integration & harmonisation',
        'Master & reference data management',
        'Data governance & operating model',
        'Data quality, lineage & controls',
        'Data privacy, security & regulatory compliance',
      ],
    },
  ],
};
