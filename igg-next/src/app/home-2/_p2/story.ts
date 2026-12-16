// The words of this homepage's opening story. They are written to fit this page's own animation (scene/desk), so
// they differ from the other homepages: each chapter says what the software window is showing at that moment.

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
  /** scroll position, in units (scene/desk/plan.ts), where the copy arrives and leaves */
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
    heading: 'Orders keep going out when a link is lost',
    body: 'We watch every site around the clock. Here the warehouse loses its link, so its traffic moves to a backup line and people carry on while our engineer repairs it. The same team updates your laptops and answers everyday requests.',
    link: { href: '/services#managed-it', label: 'Explore Managed IT' },
    in: 0.84,
    out: 2.98,
    at: 1.2,
  },
  {
    id: 'security',
    service: 'Cybersecurity',
    nav: 'Cybersecurity',
    heading: 'A stolen password is not enough to get in',
    body: 'Every sign-in needs the right password, a device we know and a place that makes sense. Here someone uses Omar’s password on an unknown device, so it is blocked and held apart while everyone else carries on. Our security team is watching day and night.',
    link: { href: '/services#cybersecurity', label: 'Explore Cybersecurity' },
    in: 3.16,
    out: 5.06,
    at: 4.02,
  },
  {
    id: 'cloud',
    service: 'Cloud Services',
    nav: 'Cloud',
    heading: 'You stop paying for cloud you do not use',
    body: 'We run your systems on Azure, AWS and Google Cloud and keep checking what is used. Here four services nobody needs are found and switched off one by one, and the monthly bill comes down each time.',
    link: { href: '/services#cloud', label: 'Explore Cloud Services' },
    in: 5.12,
    out: 7,
    at: 5.94,
  },
  {
    id: 'data',
    service: 'AI & Data',
    nav: 'AI & Data',
    heading: 'Ask a question and trust the answer',
    body: 'These sales records come from three places and do not agree. We line them up, correct what is wrong and take out the copies. Then anyone on your team can type a plain question and get an answer that stands up to checking.',
    link: { href: '/services#ai-data', label: 'Explore AI & Data' },
    in: 7.06,
    out: 9.28,
    at: 8.1,
  },
  {
    id: 'layer',
    service: 'The Intelligence Layer',
    nav: 'Intelligence Layer',
    heading: 'One layer of intelligence across all four',
    body: 'Your network, sign-ins, cloud and data all report to our AI Intelligence Layer. It notices a slowing link or an idle server early and acts on it, so most problems are fixed before anyone notices.',
    link: { href: '/intelligence-layer', label: 'See how it works' },
    in: 9.42,
    out: 99,
    at: 10.6,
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

/* ---------- "The IGG difference": one night at your company (scene/night) ---------- */

export type NightChapter = { id: string; title: string; sub: string; text: string; proof?: string; link?: { href: string; label: string } };

/** the times and events are the ones the animation shows, see scene/night/plan.ts */
export const NIGHT: { title: string; chapters: NightChapter[] } = {
  title: 'The IGG difference',
  chapters: [
    {
      id: 'layer',
      title: 'The Intelligence Layer',
      sub: 'It keeps working when your office closes',
      text: 'People go home at six. Your network, sign-ins, cloud and data keep reporting to one layer of AI, and it watches all four through the night.',
    },
    {
      id: 'heal',
      title: 'Self-healing',
      sub: 'A fault at 01:40, fixed by 01:52',
      text: 'A server in Riyadh stops while everyone is asleep. The layer finds the cause, restarts the server and checks that it works. Nobody is woken up and nobody has to raise a ticket.',
    },
    {
      id: 'secure',
      title: 'Predictive security',
      sub: 'An attack at 03:20 that gets nowhere',
      text: 'Someone tries hundreds of passwords from one address. The layer recognises the pattern in minutes, blocks the address and tells our security team, who are on duty all night.',
      proof: 'Under 15 minutes mean time to detect, GCC digital bank',
    },
    {
      id: 'cloud',
      title: 'Cloud intelligence',
      sub: 'Off while nobody needs it, on before you arrive',
      text: 'By four in the morning, six cloud services have had no users for hours. The layer switches them off and starts them again at seven, so you do not pay for an empty office.',
      proof: '31% lower cloud spend across Azure and AWS, professional services, UAE',
    },
    {
      id: 'core',
      title: 'Business outcomes',
      sub: 'Everything is ready when people arrive',
      text: 'Before eight, your managers have a short report of what happened in the night and what it saved. The layer works with the IT you already have, so there is nothing to replace.',
      link: { label: 'Explore the Intelligence Layer', href: '/intelligence-layer' },
    },
  ],
};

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
