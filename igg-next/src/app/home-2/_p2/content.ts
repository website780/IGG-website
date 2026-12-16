// Homepage copy. Taken from iggtechnology.com; edit here, not in the components.

import { CERTIFICATION, CONTACT } from '@/content/site';
import { homeOfficeDubai, whyAnalyst, whyTechnician, type Photo } from '@/content/photos';

/* ---------- inception story (the pinned 3D section) ---------- */

export type Chapter = {
  num: string;
  title: string;
  when: string;
  heading: string;
  body: string;
  /** story progress (0..1) where the copy fades in and out */
  in: number;
  out: number;
  meta?: { label: string; text: string };
  stats?: { value: string; label: string }[];
  link?: { href: string; label: string };
  final?: boolean;
};

export const HERO = {
  lines: ['Engineering every', 'layer of the modern'],
  accent: 'enterprise.',
  lede: 'From infrastructure and cloud to cybersecurity, data and AI, bringing every technology capability together.',
  primary: { href: '/contact', label: 'Start a conversation' },
  secondary: { label: 'Watch it come online', goto: 0.15 },
  in: 0,
  out: 0.045,
};

export const SCROLL_CUE = { label: 'Scroll', in: 0, out: 0.03 };

export const CHAPTERS: Chapter[] = [
  {
    num: '01', title: 'Ground truth', when: 'Weeks 1–2', in: 0.085, out: 0.215,
    heading: 'Every enterprise starts with ground truth.',
    body: 'Where a stack exists, our engineers read configs, diagrams and incident history and name the seams. Where the page is blank, they pin down the constraints before anyone draws a box.',
    meta: { label: 'In the room', text: 'Principal + layer specialist' },
  },
  {
    num: '02', title: 'Blueprint', when: 'Weeks 3–6', in: 0.255, out: 0.375,
    heading: 'One blueprint your team, our engineers and your auditor can all read.',
    body: 'Target architecture, layer by layer, with security and governance drawn in rather than appended. Every decision records the rejected alternative.',
    meta: { label: 'In the room', text: 'Architect + governance lead' },
  },
  {
    num: '03', title: 'Build', when: 'Phased', in: 0.425, out: 0.595,
    heading: 'Built in slices that each stand up alone.',
    body: 'Endpoints, network and infrastructure arrive as working slices. Your engineers sit in the same repos and standups, so handover is continuous, not an event.',
    meta: { label: 'In the room', text: 'Delivery squad + your engineers' },
  },
  {
    num: '04', title: 'Run', when: 'Ongoing or exit', in: 0.635, out: 0.755,
    heading: 'Then it runs. Every layer, around the clock.',
    body: 'Managed operation with named engineers on the rota, or a clean exit with documentation complete enough to take cold. Both are priced side by side.',
    stats: [
      { value: '24x7', label: 'Monitored coverage' },
      { value: '< 15 min', label: 'Mean time to detect' },
    ],
  },
  {
    num: '05', title: 'Secure', when: 'Across all seven layers', in: 0.785, out: 0.87,
    heading: 'Secured and governed as one system.',
    body: 'Cybersecurity and data governance are not layers. They run through every tier, from the endpoint to the AI, under ISO/IEC 27001:2022 certified controls.',
  },
  {
    num: '06', title: 'Elevate', when: 'IGG Intelligence Layer', in: 0.905, out: 1.5, final: true,
    heading: "We don't replace your systems. We make them smarter.",
    body: 'A proprietary AI layer above every service we deliver: self-healing infrastructure, predictive security posture and optimised cloud intelligence.',
    link: { href: '/intelligence-layer', label: 'Explore the Intelligence Layer' },
  },
];

/** chapter rail: where each button scrolls to */
export const RAIL = [
  { num: '01', label: 'Ground truth', goto: 0.15 },
  { num: '02', label: 'Blueprint', goto: 0.31 },
  { num: '03', label: 'Build', goto: 0.52 },
  { num: '04', label: 'Run', goto: 0.69 },
  { num: '05', label: 'Secure', goto: 0.83 },
  { num: '06', label: 'Elevate', goto: 0.99 },
];

/* ---------- partners ---------- */

/*
 * Logos live in public/partners. `ar` is the artwork's width / height (SVG viewBoxes are cropped to
 * the artwork). `s` nudges a logo's optical size where the area rule alone reads too heavy or light.
 * Before launch, swap these for the official partner-programme artwork from each OEM portal.
 *
 * `groups` is the full list by area, for the OEM partners page. `showcase` is the order the homepage
 * cycles through them, ten at a time, so the first set a visitor sees carries the best-known names
 * and every set mixes areas.
 */
export type Partner = { name: string; logo: string; ar: number; s?: number };

export type PartnerGroup = { id: string; label: string; items: Partner[] };

export const PARTNERS: {
  title: string;
  copy: string;
  link: { href: string; label: string };
  showcase: string[];
  groups: PartnerGroup[];
} = {
  title: 'Certified partners of the platforms you already run',
  copy:
    'IGG partners with 30 leading OEMs, giving you vendor-neutral advice and one team accountable for the result.',
  link: { href: '/oem-partners', label: 'Explore all 30 partners' },
  showcase: [
    'Microsoft', 'Dell Technologies', 'Cisco', 'Amazon Web Services', 'Palo Alto Networks',
    'Hewlett Packard Enterprise', 'Google Cloud', 'Fortinet', 'VMware by Broadcom', 'Oracle',
    'Microsoft Azure', 'Lenovo', 'CrowdStrike', 'SAP', 'NetApp',
    'Red Hat', 'ServiceNow', 'Zscaler', 'Veeam', 'Nutanix',
    'HPE Aruba Networking', 'SentinelOne', 'Databricks', 'Salesforce', 'CyberArk',
    'Rubrik', 'GitHub', 'Tenable', 'Qualys', 'ITSS',
  ],
  groups: [
    {
      id: 'infra',
      label: 'Infrastructure & network',
      items: [
        { name: 'Dell Technologies', logo: 'dell.svg', ar: 1, s: 1.7 },
        { name: 'Hewlett Packard Enterprise', logo: 'hpe.svg', ar: 2.39, s: 1.5 },
        { name: 'Lenovo', logo: 'lenovo.svg', ar: 4.84, s: 0.85 },
        { name: 'Cisco', logo: 'cisco.svg', ar: 1.9 },
        { name: 'HPE Aruba Networking', logo: 'hpe-aruba.svg', ar: 4.42 },
        { name: 'Nutanix', logo: 'nutanix.svg', ar: 7.84, s: 0.85 },
        { name: 'VMware by Broadcom', logo: 'vmware.svg', ar: 6.29, s: 0.9 },
        { name: 'NetApp', logo: 'netapp.svg', ar: 5.55 },
      ],
    },
    {
      id: 'cloud',
      label: 'Cloud',
      items: [
        { name: 'Microsoft', logo: 'microsoft.svg', ar: 4.68 },
        { name: 'Microsoft Azure', logo: 'azure.svg', ar: 3.47 },
        { name: 'Amazon Web Services', logo: 'aws.svg', ar: 1.67 },
        { name: 'Google Cloud', logo: 'google-cloud.svg', ar: 2.11, s: 1.45 },
        { name: 'Red Hat', logo: 'redhat.svg', ar: 4.25 },
      ],
    },
    {
      id: 'security',
      label: 'Cybersecurity',
      items: [
        { name: 'Palo Alto Networks', logo: 'paloalto.svg', ar: 5.44 },
        { name: 'Fortinet', logo: 'fortinet.svg', ar: 8.72, s: 0.85 },
        { name: 'CrowdStrike', logo: 'crowdstrike.svg', ar: 5.64 },
        { name: 'SentinelOne', logo: 'sentinelone.svg', ar: 5.91, s: 1.2 },
        { name: 'Zscaler', logo: 'zscaler.webp', ar: 4.63 },
        { name: 'CyberArk', logo: 'cyberark.svg', ar: 5, s: 1.15 },
        { name: 'Tenable', logo: 'tenable.svg', ar: 4.57, s: 0.9 },
        { name: 'Qualys', logo: 'qualys.svg', ar: 3.19 },
      ],
    },
    {
      id: 'data',
      label: 'Data & protection',
      items: [
        { name: 'Databricks', logo: 'databricks.svg', ar: 6.33 },
        { name: 'Veeam', logo: 'veeam.svg', ar: 5.55, s: 0.85 },
        { name: 'Rubrik', logo: 'rubrik.svg', ar: 3.49 },
      ],
    },
    {
      id: 'platforms',
      label: 'Enterprise platforms',
      items: [
        { name: 'ServiceNow', logo: 'servicenow.svg', ar: 6.77 },
        { name: 'SAP', logo: 'sap.svg', ar: 2.02 },
        { name: 'Salesforce', logo: 'salesforce.svg', ar: 1.43, s: 1.35 },
        { name: 'Oracle', logo: 'oracle.svg', ar: 7.69 },
        { name: 'GitHub', logo: 'github.svg', ar: 3.69, s: 0.85 },
        { name: 'ITSS', logo: 'itss.webp', ar: 2.89 },
      ],
    },
  ],
};

/* ---------- services ---------- */

/*
 * The homepage shows the four pillars as cards, each with a product-style visual (ServiceArt.tsx).
 * The heading is one sentence in one colour. `items` is the full list per pillar,
 * for the services page.
 * The figures inside the visuals are illustrative; confirm or replace them before launch.
 */
export type PillarId = 'managed' | 'security' | 'cloud' | 'data';

export const SERVICES = {
  title: 'Four services that keep your enterprise running, protected and ready for AI',
  link: { href: '/services', label: 'All services' },
};

export const PILLARS: { id: PillarId; href: string; title: string; summary: string; items: string[] }[] = [
  {
    id: 'managed', href: '/services#managed-it', title: 'Managed IT & Network',
    summary: 'Network monitoring, endpoint management, a 24/7 service desk and disciplined patch and change control.',
    items: ['Network monitoring & management', 'Infrastructure & endpoint management', '24/7 service desk & support', 'Patch & change management'],
  },
  {
    id: 'security', href: '/services#cybersecurity', title: 'Cybersecurity',
    summary: 'Threat detection and response from our SOC, with vulnerability, identity and compliance management.',
    items: ['Threat detection & response', 'SOC-as-a-Service', 'Vulnerability management', 'Identity & access, compliance & risk'],
  },
  {
    id: 'cloud', href: '/services#cloud', title: 'Cloud Services',
    summary: 'Migration, FinOps, cloud security and managed operations across Azure, AWS and Google Cloud.',
    items: ['Cloud migration & modernisation', 'Cost optimisation & FinOps', 'Cloud security & governance', 'Managed multi-cloud operations'],
  },
  {
    id: 'data', href: '/services#ai-data', title: 'AI & Data Engineering',
    summary: 'AI strategy and governance, built on data platforms with quality and lineage you can trust.',
    items: ['AI strategy & adoption roadmaps', 'Responsible AI & model governance', 'AI-ready data platforms', 'Data quality, lineage & stewardship'],
  },
];

/* ---------- technology stack (top layer first) ---------- */

/* the client's heading and intro for this section */
export const STACK_HEAD = {
  title: 'Seven layers, with two disciplines running through all of them',
  copy: 'From the endpoint to the AI intelligence layer, every tier is secured and governed as one system. Select a layer to see what IGG runs there.',
};

/** n: number, t: title, s: shorter title for small screens, k: what the layer is, d: description, r: what IGG runs there */
export type StackLayer = { n: string; t: string; s?: string; k: string; d: string; r: string[] };

export const STACK: StackLayer[] = [
  { n: '07', t: 'AI intelligence layer', k: 'Decisioning', d: 'Proprietary AI that sits above every layer to detect, predict and act. It turns operational telemetry and business data into decisions, automations and executive-level foresight.', r: ['AI-driven anomaly detection & self-healing', 'Predictive capacity, risk & performance models', 'Governed enterprise AI (AI-Gate, AI-Genesis)', 'Automation runbooks & executive reporting'] },
  { n: '06', t: 'BI tools', k: 'Reporting', d: 'Board-ready dashboards and KRA-aligned scorecards built on governed data. Reporting reflects a single version of the truth across IT and the business.', r: ['Executive dashboards & scorecards', 'Self-service analytics', 'Data Weaver natural-language insights', 'Report governance & access control'] },
  { n: '05', t: 'Applications and business systems', s: 'Applications', k: 'Systems of record', d: 'ERP, CRM, ITSM and line-of-business platforms integrated into one estate. We run, integrate and modernise them without disrupting the business that depends on them.', r: ['Application management & support', 'API & system integration', 'Legacy modernisation', 'Workflow automation & ITSM'] },
  { n: '04', t: 'Data lake', k: 'Storage & pipelines', d: 'A governed store for structured and unstructured data with lineage from source to consumption. Pipelines are observable, tested and owned so the data can be trusted.', r: ['Lakehouse & warehouse platforms', 'Ingestion & ELT pipelines', 'Data quality, lineage & catalog', 'Backup, immutability & recovery'] },
  { n: '03', t: 'Public cloud', k: 'Landing zones', d: 'Well-architected landing zones on Azure, AWS and Google Cloud with guardrails built in. Cost, security and compliance are managed continuously rather than audited after the fact.', r: ['Landing zone design & migration', 'Cloud security posture management', 'FinOps & cost optimisation', 'Managed cloud operations'] },
  { n: '02', t: 'Network', k: 'Transport & segmentation', d: 'Wired, wireless and WAN connectivity engineered for performance and isolation. Zero-trust segmentation keeps a compromise in one zone from becoming an incident everywhere.', r: ['SD-WAN & SASE', 'Zero Trust segmentation', 'Network monitoring & NOC', 'Firewalls, IPS & secure remote access'] },
  { n: '01', t: 'Endpoint', k: 'Devices & identity', d: 'Laptops, mobiles, servers and the identities behind them are the first control point. We manage the full device lifecycle with identity-first access so every session starts trusted.', r: ['Endpoint management & patching', 'Identity & access (SSO, MFA, conditional access)', 'EDR / XDR protection', 'Device lifecycle & asset tracking'] },
];

/** layer selected on first render (Endpoint) */
export const STACK_DEFAULT = 6;

/* ---------- the data hall: the intelligence layer as a scroll-driven 3D walk ---------- */

export type HallChapter = {
  id: string;
  /** the chapter heading, in sentence case */
  title: string;
  /** one plain line under the heading: what it means for the client */
  sub: string;
  text: string;
  /** a small caption with proof from a case study (figures as published on the site) */
  proof?: string;
  /** progress (0..1 through the pinned section) where the chapter takes over; matches scene/hall/DataHall.js */
  start: number;
  link?: { label: string; href: string };
};

/*
 * Plain, specific copy: what the layer does and what it means for the client, with proof from the case
 * studies where there is some. No fragments, no typed lines.
 */
export const HALL: { title: string; chapters: HallChapter[] } = {
  title: 'The IGG difference',
  chapters: [
    {
      id: 'layer',
      title: 'The Intelligence Layer',
      sub: 'What we add on top of the IT you already run',
      text: 'Most providers hand over the systems and step back. We keep a layer of AI watching them, connecting what your network, security, cloud and data platforms report so problems are caught early and results are measured against your business goals.',
      start: 0,
    },
    {
      id: 'heal',
      title: 'Self-healing',
      sub: 'Problems fixed before your users notice',
      text: 'When something starts to fail, the layer finds the cause and fixes it on its own, usually before anyone has to raise a ticket.',
      start: 0.16,
    },
    {
      id: 'secure',
      title: 'Predictive security',
      sub: 'Threats stopped before they become incidents',
      text: 'Our security operations centre watches around the clock, and suspicious activity is blocked at the edge. Compliance is checked continuously, not once a year before the audit.',
      proof: 'Under 15 minutes mean time to detect, GCC digital bank',
      start: 0.38,
    },
    {
      id: 'cloud',
      title: 'Cloud intelligence',
      sub: 'Cloud spend you can see and control',
      text: 'Cost, performance and risk for every cloud account in one view, measured against your own targets.',
      proof: '31% lower cloud spend across Azure and AWS, professional services, UAE',
      start: 0.6,
    },
    {
      id: 'core',
      title: 'Business outcomes',
      sub: 'It works with what you already have',
      text: 'No rip-and-replace and no migration project. The layer sits on your existing managed IT, security, cloud and data, and reports results against the targets your leadership already tracks.',
      start: 0.8,
      link: { label: 'Explore the Intelligence Layer', href: '/intelligence-layer' },
    },
  ],
};

/* ---------- why IGG (laid out like Retool's "Why enterprises choose Retool") ---------- */

/*
 * Three reasons, then a board of proof: client names, five proof tiles (one per case study, then the
 * OEM partners and the certification, so no two tiles open the same page), two photo tiles that link
 * to services, and the certification along the bottom. Figures come from the old site's own pages.
 * The photos are free Unsplash images (Unsplash licence), with copies in /public/photos:
 *   technician: unsplash.com/photos/technician-working-on-server-equipment-with-tools-ufT32_VFS-I
 *   analyst:    unsplash.com/photos/woman-using-black-laptop-computer-near-turned-on-flat-screen-computer-monitor-5ZnS3wK6sUg
 */
export type WhyIcon = 'team' | 'layers' | 'shield';
/** more: the hover label, "Read story" unless the tile leads somewhere other than a case study */
export type WhyStat = { area: string; text: string; source: string; href: string; more?: string };
/** pos: CSS object-position, to keep the subject in frame when the tile crops the photo */
export type WhyPhoto = { area: string; label: string; text: string; href: string; image: Photo; alt: string; pos?: string };


export const WHY: {
  title: string;
  reasons: { icon: WhyIcon; title: string; text: string }[];
  stats: WhyStat[];
  photos: WhyPhoto[];
  foot: string;
  cert: string;
} = {
  title: 'Why enterprises choose IGG',
  reasons: [
    {
      icon: 'team',
      title: 'One team accountable for the result',
      text: 'Vendor-neutral advice across 30 OEM partners in infrastructure, cloud, security and data, delivered by one team that owns the outcome.',
    },
    {
      icon: 'layers',
      title: 'Intelligence on the IT you already run',
      text: 'The IGG Intelligence Layer adds self-healing operations, predictive security and CXO reporting to your existing estate. No rip-and-replace.',
    },
    {
      icon: 'shield',
      title: 'Secured and governed in every layer',
      text: 'Cybersecurity and data governance are built into everything we deliver, run from a 24x7 SOC and NOC under ISO/IEC 27001:2022.',
    },
  ],
  stats: [
    { area: 's1', text: '31% lower cloud spend across Azure and AWS', source: 'Professional services, UAE', href: '/case-studies/multi-cloud-finops' },
    { area: 's2', text: 'Under 15 minutes mean time to detect a threat', source: 'GCC digital bank', href: '/case-studies/gcc-digital-bank-soc' },
    { area: 's3', text: '100% of critical data domains brought under governance', source: 'UAE bank, CBUAE-aligned', href: '/case-studies/case-study-mu327j0w' },
    // the 30 is the number of partner logos on the OEM partners page
    { area: 's4', text: 'Partnerships across 30 leading OEMs, one accountable partner', source: 'Vendor-neutral advice', href: '/oem-partners', more: 'See partners' },
    { area: 's5', text: 'ISO/IEC 27001:2022 certified information security management', source: 'Independently audited', href: '/about#certifications', more: 'See certification' },
  ],
  photos: [
    {
      area: 'p1', label: 'Managed IT and network services', href: '/services#managed-it',
      text: 'Network monitoring, endpoint management, a 24/7 service desk and disciplined patch and change control.',
      image: whyTechnician, alt: 'A technician in a hi-vis vest working on server equipment',
    },
    {
      area: 'p2', label: 'Cybersecurity and 24x7 SOC', href: '/services#cybersecurity',
      text: 'Threat detection and response from our SOC, with vulnerability, identity and compliance management.',
      image: whyAnalyst, alt: 'An analyst working at her screens', pos: '30% center',
    },
  ],
  foot: 'Trusted by banks, financial institutions and enterprises across the GCC to run, secure and modernise their IT',
  cert: CERTIFICATION.label,
};

/* ---------- case studies ---------- */

export const CASES = [
  {
    href: '/case-studies/gcc-digital-bank-soc',
    sector: 'Financial services, UAE',
    title: 'Standing up a 24x7 SOC for a GCC digital bank',
    summary: 'From no security operations function to a certified 24x7 SOC with predictive threat detection in under four months.',
    metrics: [
      { value: '< 15 min', label: 'Mean time to detect' },
      { value: '24x7', label: 'Monitored coverage' },
      { value: '0', label: 'Missed critical alerts since go-live' },
    ],
  },
  {
    href: '/case-studies/case-study-mu327j0w',
    sector: 'Banking, UAE',
    title: 'Turning regulatory expectations into trusted data',
    summary: 'A CBUAE-aligned data governance framework spanning ownership, quality, lineage, classification and regulatory controls.',
    metrics: [
      { value: '100%', label: 'Critical data domains under governance' },
      { value: '40+', label: 'Governance controls established' },
      { value: 'End-to-end', label: 'Designed, implemented and operationalised' },
    ],
  },
  {
    href: '/case-studies/multi-cloud-finops',
    sector: 'Professional services, UAE',
    title: 'Cutting multi-cloud spend while raising the security posture',
    summary: 'A governed landing-zone redesign across Azure and AWS, with FinOps built into operations.',
    metrics: [
      { value: '31%', label: 'Cloud spend reduced' },
      { value: '100%', label: 'Workloads under policy' },
      { value: 'Monthly', label: 'CXO scorecards' },
    ],
  },
];

/* ---------- about IGG ---------- */
/*
 * The short About section. The heading and the lead are the client's own wording from their About page
 * ("Built by practitioners. Designed for enterprise." and the leadership introduction), joined into one
 * sentence each. The companies are where the leadership team worked before IGG, from the same page.
 * The photo is a free Unsplash photo (a copy is in /public/photos) until IGG has a photo of its own:
 *   an open-plan office in Dubai (fitted out by Hammer Interior), by Hammer Group  https://unsplash.com/photos/bEBLQQPhqi8
 * It is another company's office, so the alt text describes it without calling it IGG's.
 */
/** pos: CSS object-position, to keep the subject in frame when the wide crop cuts the photo */
export type AboutPhoto = { image: Photo; alt: string; pos?: string };

export const ABOUT: { title: string; lead: string; copy: string; link: { href: string; label: string }; photo: AboutPhoto } = {
  title: 'Built by practitioners, designed for enterprise',
  lead: "Our leadership team has operated on the buyer's side of enterprise IT, scaling startups into multi-billion-dollar enterprises and serving clients across 16+ global locations.",
  copy: 'Before IGG, our leaders worked at Fractal, DirectI, NTT, SymphonyAI, Newfold, Mettler Toledo, Inspira and Armstrong Dematic.',
  link: { href: '/about', label: 'About IGG' },
  photo: {
    image: homeOfficeDubai,
    alt: 'A modern open-plan office with a long shared meeting table',
  },
};

/* ---------- closing call to action ---------- */
/*
 * Laid out like Stripe's "Ready to get started?". The heading and the line under it are the client's own
 * wording from the old homepage: "Have a challenge worth solving? Let's bring the right technology,
 * experience and people together." Their "No rip-and-replace. No disruption." line is left out.
 * The email address and phone number come from CONTACT, so they always match the footer.
 */
export type CtaIcon = 'mail' | 'phone';
export type CtaWay = { icon: CtaIcon; title: string; text: string; link: string; href: string };

export const CTA: { title: string; copy: string; button: { label: string; href: string }; ways: CtaWay[] } = {
  title: 'Have a challenge worth solving?',
  copy: "Let's bring the right technology, experience and people together.",
  button: { label: 'Talk to us', href: '/contact' },
  ways: [
    { icon: 'mail', title: 'Email us', text: 'Tell us about your environment and what you want to change.', link: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: 'phone', title: 'Call us', text: 'Speak with our team at our office in Business Bay, Dubai.', link: CONTACT.phone, href: CONTACT.phoneHref },
  ],
};

export const CLIENTS = ['Ruya Bank', 'FII Institute', 'Alraedah Finance', 'Fractal', 'Pemo', 'Tabadulat', 'AGT NextGen', 'Centre Systems Group'];
