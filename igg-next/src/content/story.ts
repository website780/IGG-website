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
  /** scroll position, in units (scene/tiles/plan.js), where the copy arrives and leaves */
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
    heading: 'A link fails and your people keep working',
    body: 'We watch your network around the clock, keep every device patched and run the service desk. When a connection drops, traffic takes another route while our engineers repair it.',
    link: { href: '/services#managed-it', label: 'Explore Managed IT' },
    in: 0.98,
    out: 2.98,
    at: 1.45,
  },
  {
    id: 'security',
    service: 'Cybersecurity',
    nav: 'Cybersecurity',
    heading: 'One bad sign-in is stopped at the door',
    body: 'Every sign-in, device and file is checked before it gets through. Our security team watches all day and all night, and anything suspicious is held apart before it can reach your systems.',
    link: { href: '/services#cybersecurity', label: 'Explore Cybersecurity' },
    in: 3.28,
    out: 4.98,
    at: 3.56,
  },
  {
    id: 'cloud',
    service: 'Cloud Services',
    nav: 'Cloud',
    heading: 'You stop paying for cloud you do not use',
    body: 'We move your systems to Azure, AWS or Google Cloud and run them for you. We keep looking for services nobody needs, switch them off and bring the monthly bill down.',
    link: { href: '/services#cloud', label: 'Explore Cloud Services' },
    in: 5.26,
    out: 6.92,
    at: 5.56,
  },
  {
    id: 'data',
    service: 'AI & Data',
    nav: 'AI & Data',
    heading: 'Ask a question and trust the answer',
    body: 'We bring scattered records together, fix what is wrong and keep them organised. Then anyone on your team can ask a plain question and get an answer that stands up to checking.',
    link: { href: '/services#ai-data', label: 'Explore AI & Data' },
    in: 7.2,
    out: 8.98,
    at: 7.5,
  },
  {
    id: 'layer',
    service: 'The Intelligence Layer',
    nav: 'Intelligence Layer',
    heading: 'One layer of intelligence across all four',
    body: 'Our AI Intelligence Layer sits above every service we run. It learns from all of them, so most problems are found and fixed before anyone notices.',
    link: { href: '/intelligence-layer', label: 'See how it works' },
    in: 9.26,
    out: 99,
    at: 9.95,
  },
];

/** labels pinned to places in the 3D (TilesWorld's pins): what they say and when they show, in units */
export type StoryLabel = { pin: string; from: number; to: number; kind: 'name' | 'note' | 'logo' | 'small'; tone?: 'alert' | 'bad' | 'ok' | 'brand'; text: string; logo?: string; below?: boolean; left?: boolean };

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
