// The homepage's opening story: the headline, then one chapter per service. Its own file, because the three saved
// homepages (/home-purple, /home-new, /home-light) still read the earlier story from content/home.ts.

export const OPENING = {
  lines: ['Engineering every', 'layer of the modern'],
  accent: 'enterprise.',
  lede: 'From infrastructure and cloud to cybersecurity, data and AI, bringing every technology capability together.',
  primary: { href: '/contact', label: 'Start a conversation' },
  secondary: { label: 'See what we do' },
  out: 0.42,
};

export type StoryChapter = {
  id: string;
  service: string;
  /** short name in the row of links under the story */
  nav: string;
  heading: string;
  body: string;
  link: { href: string; label: string };
  /** scroll position, in units (scene/charts/plan.js), where the copy arrives and leaves */
  in: number;
  out: number;
  /** where "See what we do" and the chapter links scroll to */
  at: number;
};

export const STORY: StoryChapter[] = [
  {
    id: 'managed',
    service: 'Managed IT & Network',
    nav: 'Managed IT',
    heading: 'Faults are fixed while the office is closed',
    body: 'We watch every site around the clock, including the hours when nobody is there. When a link drops at night, our engineers get it working again before the first person arrives.',
    link: { href: '/services#managed-it', label: 'Explore Managed IT' },
    in: 0.8,
    out: 2.86,
    at: 1.16,
  },
  {
    id: 'security',
    service: 'Cybersecurity',
    nav: 'Cybersecurity',
    heading: 'An attack at three in the morning gets nowhere',
    body: 'We know what a normal day looks like for your company. When sign-ins suddenly jump in the middle of the night, they are blocked at once and passed to our security team.',
    link: { href: '/services#cybersecurity', label: 'Explore Cybersecurity' },
    in: 3.02,
    out: 4.68,
    at: 3.46,
  },
  {
    id: 'cloud',
    service: 'Cloud Services',
    nav: 'Cloud',
    heading: 'You stop paying for cloud you do not use',
    body: 'We move your systems to Azure, AWS or Google Cloud and run them for you. We keep looking for services nobody uses and switch them off, so the monthly bill comes down.',
    link: { href: '/services#cloud', label: 'Explore Cloud Services' },
    in: 4.84,
    out: 6.52,
    at: 5.24,
  },
  {
    id: 'data',
    service: 'AI & Data',
    nav: 'AI & Data',
    heading: 'Plan next year with numbers you can trust',
    body: 'We bring scattered records together and put right what is wrong. With one clean history, your team can see what to expect, and check it against what really happens.',
    link: { href: '/services#ai-data', label: 'Explore AI & Data' },
    in: 6.68,
    out: 8.64,
    at: 7.06,
  },
  {
    id: 'layer',
    service: 'The Intelligence Layer',
    nav: 'Intelligence Layer',
    heading: 'One layer of intelligence across all four',
    body: 'Our AI Intelligence Layer sits above every service we run. It learns from all of them, so most problems are found and fixed before anyone notices.',
    link: { href: '/intelligence-layer', label: 'See how it works' },
    in: 8.8,
    out: 99,
    at: 9.3,
  },
];

/** "The IGG difference" (scene/stream): the five texts, each about what the flow beside it shows */
export const DIFFERENCE: { title: string; chapters: { id: string; title: string; sub: string; text: string; proof?: string; link?: { href: string; label: string } }[] } = {
  title: 'The IGG difference',
  chapters: [
    {
      id: 'layer',
      title: 'The Intelligence Layer',
      sub: 'Four services, joined by one layer of AI',
      text: 'Most providers run each system on its own. We bring what your network, security, cloud and data report into one place, so it can be read together and turned into results for your business.',
    },
    {
      id: 'heal',
      title: 'Self-healing',
      sub: 'Problems fixed before your users notice',
      text: 'When a connection starts to fail, the layer finds the cause and repairs it, usually before anyone has to raise a ticket. Everything else carries on working.',
    },
    {
      id: 'secure',
      title: 'Predictive security',
      sub: 'Threats stopped before they become incidents',
      text: 'Suspicious activity gets as far as the layer and no further. Our security operations centre watches around the clock and follows up on everything that was stopped.',
      proof: 'Under 15 minutes mean time to detect, GCC digital bank',
    },
    {
      id: 'cloud',
      title: 'Cloud intelligence',
      sub: 'Cloud spend you can see and control',
      text: 'Cloud use tends to grow without anyone deciding it should. The layer shows which part nobody needs, and we take it out so you pay for what you use.',
      proof: '31% lower cloud spend across Azure and AWS, professional services, UAE',
    },
    {
      id: 'core',
      title: 'Business outcomes',
      sub: 'Results measured against your own targets',
      text: 'The layer works with the IT you already have, so there is nothing to replace first. Your leadership sees each result next to the target it already tracks.',
      link: { label: 'Explore the Intelligence Layer', href: '/intelligence-layer' },
    },
  ],
};

/** labels pinned to places in the 3D (TilesWorld's pins): what they say and when they show, in units */
export type StoryLabel = { pin: string; from: number; to: number; kind: 'name' | 'note' | 'logo' | 'small'; tone?: 'alert' | 'bad' | 'ok' | 'brand'; text: string; logo?: string; below?: boolean; left?: boolean };

/** labels pinned to places around the paper (PaperWorld's pins) */
export const PAPER_LABELS: StoryLabel[] = [
  { pin: 'left', from: 1.0, to: 99, kind: 'name', text: 'Head office' },
  { pin: 'right', from: 1.0, to: 99, kind: 'name', text: 'Branch' },
  { pin: 'support', from: 1.68, to: 2.2, kind: 'note', tone: 'alert', text: 'This link is failing', below: true },
  { pin: 'support', from: 2.34, to: 99, kind: 'note', tone: 'ok', text: 'Repaired, and nobody had to stop', below: true },
];

export const LABELS: StoryLabel[] = [
  { pin: 'site-hq', from: 1.06, to: 2.84, kind: 'name', text: 'Head office' },
  { pin: 'site-branch', from: 1.06, to: 2.84, kind: 'name', text: 'Branch office' },
  { pin: 'site-cloud', from: 1.06, to: 2.84, kind: 'name', text: 'Cloud' },
  { pin: 'site-warehouse', from: 1.06, to: 2.84, kind: 'name', text: 'Warehouse' },
  { pin: 'site-remote', from: 1.06, to: 2.84, kind: 'name', text: 'Remote team' },
  { pin: 'site-backup', from: 1.06, to: 2.84, kind: 'name', text: 'Backup site' },

  { pin: 'gate', from: 3.5, to: 4.86, kind: 'name', text: 'Security check' },
  { pin: 'threat', from: 3.9, to: 4.3, kind: 'note', tone: 'bad', text: 'Sign-in blocked' },
  { pin: 'threat', from: 4.42, to: 4.86, kind: 'note', tone: 'bad', text: 'Held for our security team' },

  { pin: 'cloud-azure', from: 5.46, to: 6.8, kind: 'logo', text: 'Azure', logo: '/partners/azure.svg', below: true },
  { pin: 'cloud-aws', from: 5.46, to: 6.8, kind: 'logo', text: 'AWS', logo: '/partners/aws.svg', below: true },
  { pin: 'cloud-google', from: 5.46, to: 6.8, kind: 'logo', text: 'Google Cloud', logo: '/partners/google-cloud.svg', below: true },
  { pin: 'spare', from: 5.7, to: 6.12, kind: 'note', tone: 'alert', text: 'Nobody is using these' },
  { pin: 'spend', from: 6.4, to: 6.8, kind: 'note', tone: 'ok', text: 'A lower monthly bill', below: true },

  { pin: 'ask', from: 7.94, to: 8.84, kind: 'note', tone: 'brand', text: 'Which month sold the most?' },
  { pin: 'answer', from: 8.42, to: 8.84, kind: 'note', tone: 'ok', text: 'June' },
  ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((text, i): StoryLabel => ({ pin: `month-${i}`, from: 8.3, to: 8.84, kind: 'small', text, below: true })),

  { pin: 'group-managed', from: 9.5, to: 99, kind: 'name', text: 'Managed IT', left: true },
  { pin: 'group-security', from: 9.5, to: 99, kind: 'name', text: 'Cybersecurity' },
  { pin: 'group-cloud', from: 9.5, to: 99, kind: 'name', text: 'Cloud', below: true },
  { pin: 'group-data', from: 9.5, to: 99, kind: 'name', text: 'AI & Data', below: true },
];

/** what the network scene says beside the warehouse as its link fails and recovers */
export const NETWORK_STATUS = [
  { from: 1.66, to: 2.08, tone: 'alert', text: 'Connection lost' },
  { from: 2.08, to: 2.5, tone: 'ok', text: 'Back online by another route' },
  { from: 2.5, to: 2.84, tone: 'ok', text: 'Link repaired' },
] as const;

/** labels pinned to the ribbon in "The IGG difference" (scene/ribbon); its texts stay in content/home.ts, HALL */
export const RIBBON_LABELS: StoryLabel[] = [
  { pin: 'network', from: 0, to: 0.72, kind: 'name', text: 'Network' },
  { pin: 'security', from: 0, to: 0.72, kind: 'name', text: 'Security' },
  { pin: 'cloud', from: 0, to: 0.72, kind: 'name', text: 'Cloud' },
  { pin: 'data', from: 0, to: 0.72, kind: 'name', text: 'Data', below: true },
  { pin: 'fray', from: 1.36, to: 1.78, kind: 'note', tone: 'alert', text: 'Something starts to fail' },
  { pin: 'fray', from: 2.06, to: 2.4, kind: 'note', tone: 'ok', text: 'Fixed before anyone noticed' },
  { pin: 'guard', from: 2.6, to: 2.92, kind: 'note', tone: 'bad', text: 'Suspicious activity' },
  { pin: 'guard', from: 2.96, to: 3.34, kind: 'note', tone: 'ok', text: 'Blocked at the edge' },
  { pin: 'swell', from: 3.58, to: 3.88, kind: 'note', tone: 'alert', text: 'Paying for more than you use' },
  { pin: 'swell', from: 4.06, to: 4.34, kind: 'note', tone: 'ok', text: 'Cut back to what you need' },
  { pin: 'target', from: 4.82, to: 99, kind: 'name', text: 'Target' },
  { pin: 'ahead', from: 4.96, to: 99, kind: 'note', tone: 'ok', text: 'Ahead of target', left: true },
];
