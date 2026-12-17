// The words and films of this homepage's opening (components/Opening.tsx): one film and one colour block for each
// service, then one film across the whole screen for the Intelligence Layer.
// The films are free under the Mixkit Stock Video Free License (read 17 December 2026):
//   desk 4804, security 42664, cloud 1807, data 42648, office 914 on mixkit.co/free-stock-video
// The four service films are shown as filmed, only made smaller for the web.
import { filmCloud, filmData, filmDesk, filmOffice, filmSecurity, type Photo } from '@/content/photos';

export const OPENING = {
  lines: ['Engineering every', 'layer of the modern'],
  accent: 'enterprise',
  lede: 'From infrastructure and cloud to cybersecurity, data and AI, bringing every technology capability together.',
  primary: { href: '/contact', label: 'Start a conversation' },
  secondary: { label: 'See what we do' },
};

export type Film = { src: string; poster: Photo; /** the part of the picture to keep in view, across and down, 0 to 1 */ focus: [number, number]; /** the same while the film is one of four narrow strips */ strip?: [number, number]; /** the same while the four stand side by side at the start, if not the strip's */ start?: [number, number] };
export type Scene = { id: string; service: string; short: string; heading: string; body: string; link: { href: string; label: string }; film: Film };

export const SCENES: Scene[] = [
  {
    id: 'managed',
    service: 'Managed IT and Network',
    short: 'Managed IT',
    heading: 'Your people work, we keep everything running',
    body: 'We watch your network around the clock, keep every device up to date and run the service desk your teams rely on.',
    link: { href: '/services#managed-it', label: 'Explore Managed IT' },
    film: { src: '/video/film-desk.a02e7c179b.mp4', poster: filmDesk, focus: [0.4, 0.4], strip: [0.16, 0.1], start: [0.44, 0.1] },
  },
  {
    id: 'security',
    service: 'Cybersecurity',
    short: 'Cybersecurity',
    heading: 'Someone is always watching, so you don’t have to',
    body: 'Our security team watches every sign-in, device and network day and night, and stops suspicious activity before it spreads.',
    link: { href: '/services#cybersecurity', label: 'Explore Cybersecurity' },
    film: { src: '/video/film-security.17c8e5a15f.mp4', poster: filmSecurity, focus: [0.6, 0.3], strip: [0.83, 0.1] },
  },
  {
    id: 'cloud',
    service: 'Cloud Services',
    short: 'Cloud',
    heading: 'The cloud, without the surprise bills',
    body: 'We move your systems to Azure, AWS or Google Cloud, run them for you and switch off what nobody is using.',
    link: { href: '/services#cloud', label: 'Explore Cloud Services' },
    film: { src: '/video/film-cloud.a13b3440a3.mp4', poster: filmCloud, focus: [0.6, 0.5], strip: [0.68, 0.5] },
  },
  {
    id: 'data',
    service: 'Data and AI',
    short: 'Data and AI',
    heading: 'Everyone decides from the same numbers',
    body: 'We bring scattered records together, check them and keep them organised, so your teams and your AI tools work from the same facts.',
    link: { href: '/services#ai-data', label: 'Explore Data and AI' },
    film: { src: '/video/film-data.34e3f1d622.mp4', poster: filmData, focus: [0.6, 0.35], strip: [0.34, 0.3] },
  },
];

export const WHOLE = {
  service: 'The Intelligence Layer',
  heading: 'One layer above it all, seeing the whole picture',
  body: 'Our AI Intelligence Layer sits above every service we run. It learns from all of them, so most problems are found and fixed before anyone notices.',
  link: { href: '/intelligence-layer', label: 'See how it works' },
  film: { src: '/video/film-office.36ba33bf55.mp4', poster: filmOffice, focus: [0.5, 0.5] } as Film,
};
