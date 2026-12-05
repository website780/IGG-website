// Insights, from IGG's old Insights pages (read 4 Dec 2026). Article text is IGG's; one heading was joined
// into a single sentence ("Dashboards report. Intelligence acts.").

import type { HeroImage } from '@/components/inner/PageHero';
import { heroArticleDashboard, heroArticleZeroTrust, heroInsights } from './photos';

export type Topic = 'Cybersecurity' | 'Intelligence Layer' | 'Operations';

export type Block =
  | { type: 'h2' | 'p'; text: string }
  | { type: 'ul' | 'ol'; items: { lead?: string; text: string }[] };

export type Article = {
  slug: string;
  title: string;
  /** the hero photo (free under the Unsplash licence) */
  hero: HeroImage;
  dek: string;
  /** ISO date */
  date: string;
  topics: Topic[];
  body: Block[];
  related: { label: string; href: string }[];
};

export const ARTICLES: Article[] = [
  {
    slug: 'why-an-intelligence-layer-beats-another-dashboard',
    hero: { src: heroArticleDashboard, alt: 'Someone working at a desk beside a screen of charts', pos: 'center 6%' }, // Vitaly Gariev: https://unsplash.com/photos/1nVQJc4YLKM
    title: 'Why an intelligence layer beats another dashboard',
    dek: 'Most enterprises are not short of monitoring. They are short of decisions. Here is how an AI overlay changes the operating model.',
    date: '2026-09-03',
    topics: ['Intelligence Layer', 'Operations'],
    body: [
      { type: 'h2', text: 'Dashboards report, intelligence acts' },
      { type: 'p', text: 'Every managed service provider ships a dashboard. Few ship a system that resolves the incident before the dashboard turns red.' },
      { type: 'p', text: 'The IGG Intelligence Layer sits above managed IT, cybersecurity and cloud operations and does three things:' },
      {
        type: 'ul',
        items: [
          { lead: 'Detects', text: 'anomalies across the whole estate, not one tool at a time.' },
          { lead: 'Predicts', text: 'capacity, risk and performance inflection points.' },
          { lead: 'Acts', text: 'through automation runbooks that self-heal the common failure modes.' },
        ],
      },
      { type: 'p', text: 'The result is KRA-aligned reporting the C-suite can actually use.' },
    ],
    related: [
      { label: 'How the Intelligence Layer works', href: '/intelligence-layer' },
      { label: 'Multi-cloud FinOps case study', href: '/case-studies/multi-cloud-finops' },
    ],
  },
  {
    slug: 'zero-trust-without-the-rip-and-replace',
    hero: { src: heroArticleZeroTrust, alt: 'Three colleagues talking as they walk outside an office building', pos: 'center 15%' }, // Vitaly Gariev: https://unsplash.com/photos/71tQekZUJvM
    title: 'Zero Trust without the rip-and-replace',
    dek: 'You do not need a new stack to adopt Zero Trust. You need a sequence. This is the one we use with enterprise clients.',
    date: '2026-08-16',
    topics: ['Cybersecurity'],
    body: [
      { type: 'h2', text: 'Start with identity, not the firewall' },
      { type: 'p', text: 'Zero Trust programmes fail when they start as a procurement exercise. We start with identity and access, then endpoints, then network segmentation, measuring risk reduction at each step.' },
      {
        type: 'ol',
        items: [
          { text: 'Identity and access management' },
          { text: 'Endpoint security and posture' },
          { text: 'SASE and micro-segmentation' },
          { text: 'SIEM and SOAR for continuous validation' },
        ],
      },
    ],
    related: [
      { label: 'Cybersecurity services', href: '/services#cybersecurity' },
      { label: 'The 24x7 SOC case study', href: '/case-studies/gcc-digital-bank-soc' },
    ],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);

export const INSIGHTS_PAGE = {
  /* hero photo by Mina Rad, free under the Unsplash licence (right side trimmed): https://unsplash.com/photos/rdOe4qhSVsA */
  hero: { src: heroInsights, alt: 'A woman reading at her desk in an open-plan office', pos: 'center 56%' },
  title: 'Field notes from our engineers',
  lede: 'How we run, secure and modernise enterprise IT, written by the people who do it.',
  description: 'How we think about running, securing and modernising enterprise IT, written by the people who do it every day.',
};
