import { heroCaseFinops, heroCaseGovernance, heroCaseSoc, lifeTeam, serviceSecurity, type Photo } from './photos';

// The words of the homepage's colourful sections. Facts are IGG's own, from the Services, About and Partners pages.

export const FRONT_ABOUT = {
  title: 'One IT partner, connected worldwide',
  copy: 'From Business Bay, Dubai, we run managed IT, cybersecurity, cloud, data and AI, with partners and clients around the world.',
  link: { href: '/about', label: 'About IGG' },
  /** count: the figure runs up to this number when the band comes into view */
  figures: [
    { value: '30', count: 30, label: 'Technology partners' },
    { value: '24x7', label: 'Security and network operations' },
    { value: '7', count: 7, label: 'Practice areas' },
  ] as { value: string; count?: number; label: string }[],
};

/*
 * The places the light reaches on the world map, in the order it reaches them. x and y are on the map in
 * components/front/world-map.ts. Partner places are cities where IGG's technology partners have their head office or a
 * large one. Client places are the home cities of clients named on the Clientele page (FII Institute and Alraedah in
 * Riyadh, Fractal in Mumbai and New York). IGG needs to confirm the list and can add its own.
 * main: also named on phones, where there is room for only a few.
 */
export type WorldPlace = { name: string; kind: 'partner' | 'client'; x: number; y: number; side?: 'left' | 'right' | 'top' | 'bottom'; main?: boolean };
export const WORLD_PLACES: WorldPlace[] = [
  { name: 'London', kind: 'partner', x: 483, y: 177, side: 'left', main: true },
  { name: 'Singapore', kind: 'partner', x: 779, y: 345, side: 'bottom', main: true },
  { name: 'New York', kind: 'client', x: 271, y: 222, side: 'right', main: true },
  { name: 'Mumbai', kind: 'client', x: 691, y: 294, side: 'bottom' },
  { name: 'Seattle', kind: 'partner', x: 133, y: 194, side: 'left' },
  { name: 'Sydney', kind: 'partner', x: 915, y: 452, side: 'bottom', main: true },
  { name: 'Johannesburg', kind: 'partner', x: 563, y: 427, side: 'bottom' },
  { name: 'Riyadh', kind: 'client', x: 616, y: 276, side: 'left' },
  { name: 'Austin', kind: 'partner', x: 204, y: 258, side: 'bottom' },
  { name: 'Tokyo', kind: 'partner', x: 882, y: 240, side: 'right' },
  { name: 'Walldorf', kind: 'partner', x: 507, y: 187, side: 'top' },
  { name: 'São Paulo', kind: 'partner', x: 350, y: 418, side: 'right', main: true },
  { name: 'San Jose', kind: 'partner', x: 135, y: 234, side: 'left' },
  { name: 'Beijing', kind: 'partner', x: 815, y: 225, side: 'top' },
];

export const FRONT_PARTNERS = {
  title: 'Certified partners of the platforms you already run',
  link: { href: '/oem-partners', label: 'Explore all 30 partners' },
};

export type TileArt = 'managed' | 'apps' | 'cloud' | 'continuity' | 'security' | 'workplace' | 'data' | 'ai';

/* IGG's four services, with the names the site uses for them everywhere */
export const FRONT_SOLUTIONS = {
  title: 'Four services that keep your enterprise running',
  tiles: [
    { art: 'managed', title: 'Managed IT & Network', text: 'Your network, devices and support, watched day and night.', href: '/services#managed-it' },
    { art: 'security', title: 'Cybersecurity', text: 'Protection for every person, device and application.', href: '/services#cybersecurity' },
    { art: 'cloud', title: 'Cloud Services', text: 'Move to the cloud, run it well and pay only for what you use.', href: '/services#cloud' },
    { art: 'data', title: 'AI & Data Engineering', text: 'AI that is safe to use, built on clean data you can trust.', href: '/services#ai-data' },
  ] as { art: TileArt; title: string; text: string; href: string }[],
};

export type IndustryIcon = 'bank' | 'finance' | 'professional' | 'factory' | 'government' | 'health' | 'retail' | 'logistics' | 'property';

/*
 * IGG's own content confirms only banking, financial services and professional services. The other six are our
 * suggestions and need the client's approval before this goes live.
 */
export const FRONT_INDUSTRIES = {
  title: 'Industries we serve',
  copy: 'Every sector has its own rules, risks and pace. We plan, run and protect IT around yours.',
  link: { href: '/case-studies', label: 'See client results' },
  items: [
    { icon: 'bank', name: 'Banking' },
    { icon: 'finance', name: 'Financial services' },
    { icon: 'professional', name: 'Professional services' },
    { icon: 'government', name: 'Government' },
    { icon: 'health', name: 'Healthcare' },
    { icon: 'factory', name: 'Manufacturing' },
    { icon: 'retail', name: 'Retail' },
    { icon: 'logistics', name: 'Logistics' },
    { icon: 'property', name: 'Real estate' },
  ] as { icon: IndustryIcon; name: string }[],
};

/*
 * Stock photos standing in until IGG sends its own team photos or a short film. All are free Unsplash photos,
 * kept at 2200px in src/assets/photos. pos keeps the faces inside the letters and in the crop on phones.
 */
export const FRONT_LIFE = {
  lead: 'Life at',
  word: 'IGG',
  title: 'The people who look after your IT',
  link: { href: '/careers', label: 'Join the team' },
  /*
   * 12 seconds cut from six clips under Mixkit's Stock Video Free License (commercial use, no credit needed; other
   * clips on that site are "Restricted", so check before swapping one). In order, at https://mixkit.co/free-stock-video/
   *   two-coworkers-talking-and-laughing-4872, business-man-exposing-graphs-42648, busy-office-space-918,
   *   woman-and-man-working-at-a-call-center-4610, business-meeting-in-a-meeting-room-42644, office-meeting-261
   * The part after the dot is the file's fingerprint: give a changed video a new one, as browsers keep these files
   * for a year. `poster` is its first frame. `cuts` holds the second each clip starts and where its main person
   * stands across the frame, so upright screens, which show only a part of it, keep that person in view.
   */
  video: '/video/life-wide.e0a5f39123.mp4',
  poster: lifeTeam as Photo,
  cuts: [[0, 0.67], [2.2, 0.4], [4.12, 0.42], [5.84, 0.68], [7.96, 0.63], [9.96, 0.52]] as [number, number][],
};

/*
 * The steps are IGG's own, from the six chapters of its delivery story (CHAPTERS in content/home.ts), in shorter
 * words: reading the stack that exists or agreeing the limits of a new one, one blueprint, building in slices,
 * running it or handing it over, then the Intelligence Layer. The one-business-day reply is the Contact page's promise.
 */
export type DeliverIcon = 'talk' | 'run' | 'improve';
export const FRONT_DELIVER = {
  title: 'How we deliver',
  copy: 'Improve what you already run, or build something new. Both start with a conversation and finish with IT that is looked after.',
  startLabel: 'Both start here',
  endLabel: 'Both finish here',
  start: { icon: 'talk' as DeliverIcon, title: 'Talk', text: 'A leader replies within one business day.' },
  paths: [
    {
      id: 'a', title: 'Improve what you run today',
      steps: [
        { title: 'Review', text: 'Your setup, diagrams and incident history.' },
        { title: 'Plan', text: 'One plan your team and auditor can both read.' },
        { title: 'Upgrade', text: 'In stages, keeping the systems you have.' },
      ],
    },
    {
      id: 'b', title: 'Build something new',
      steps: [
        { title: 'Agree', text: 'What it must do and the rules it must meet.' },
        { title: 'Design', text: 'Security and governance in from the start.' },
        { title: 'Build', text: 'In parts that each work on their own.' },
      ],
    },
  ],
  run: { icon: 'run' as DeliverIcon, title: 'Run', text: 'By our named engineers, or handed to your team.' },
  improve: { icon: 'improve' as DeliverIcon, title: 'Improve', text: 'Our Intelligence Layer finds problems early.' },
};

/* Figures, clients and stories are from the three case studies in content/cases.ts. Two panels are the same bank's. */
export const FRONT_RESULTS = {
  title: 'Results our clients can measure',
  panels: [
    {
      id: 'cloud', value: '31%', label: 'lower cloud spend', client: 'A professional services group, UAE',
      text: 'We rebuilt its Azure and AWS setup with clear rules and budgets, and a monthly report for its leaders.',
      href: '/case-studies/multi-cloud-finops', photo: heroCaseFinops, alt: 'A woman presenting a graph to colleagues', pos: '34% 50%',
    },
    {
      id: 'detect', value: '< 15 min', label: 'to detect a threat', client: 'A GCC digital bank',
      text: 'Alerts used to wait for days. Now our security team watches around the clock and acts straight away.',
      href: '/case-studies/gcc-digital-bank-soc', photo: serviceSecurity, alt: 'Two analysts watching their screens in a security operations centre', pos: '86% 50%',
    },
    {
      id: 'data', value: '100%', label: 'of critical data under control', client: 'A Dubai-based digital bank',
      text: 'Every critical set of data now has an owner, quality checks and the controls its regulator expects.',
      href: '/case-studies/case-study-mu327j0w', photo: heroCaseGovernance, alt: 'A senior manager going through papers at his desk', pos: '62% 20%',
    },
    {
      id: 'alerts', value: '0', label: 'critical alerts missed', client: 'A GCC digital bank',
      text: 'From no security team to a full 24x7 operation in under four months, with nothing critical missed since.',
      href: '/case-studies/gcc-digital-bank-soc', photo: heroCaseSoc, alt: 'Three colleagues in a meeting by a bright window', pos: '52% 50%',
    },
  ] as { id: string; value: string; label: string; client: string; text: string; href: string; photo: Photo; alt: string; pos: string }[],
};
