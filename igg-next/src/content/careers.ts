// Careers copy, from IGG's old Careers and Sales Manager pages (read 4 Dec 2026). Role text is IGG's.
import { CONTACT } from './site';
import type { HeroImage } from '@/components/inner/PageHero';
import { heroCareers, heroRoleSales } from './photos';

export const CAREERS_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence (mirrored): https://unsplash.com/photos/jPLvaZ06uy0 */
  hero: { src: heroCareers, alt: 'A team gathered round a desk, celebrating a win together', pos: 'center 18%' },
  title: 'Build the systems enterprises run on',
  lede: 'We hire practitioners, not ticket-takers, across our offices and remote teams.',
  description: 'We hire practitioners, not ticket-takers. Explore open roles across our offices and remote teams.',
};

export const CAREERS_WORK = {
  title: 'How we work, in four values',
  copy: 'The EPIC philosophy is how we treat clients and each other, and what we look for when we hire.',
};

export const ROLES_SECTION = {
  id: 'roles',
  title: 'Open positions',
  copy: 'We hire practitioners who care about outcomes. If you like building, securing and running the systems enterprises depend on, we would like to hear from you.',
};

/* a CV sent on spec; the old site gave no address for it, so the general one is used until IGG names one */
export const CV_ON_FILE = {
  title: 'Not the right fit yet?',
  copy: "Send your CV and we'll keep it on file for the next role that matches.",
  email: CONTACT.email,
  href: `mailto:${CONTACT.email}?subject=${encodeURIComponent('CV for IGG Technology')}`,
};

export type Role = {
  slug: string;
  /** the hero photo (free under the Unsplash licence) */
  hero: HeroImage;
  title: string;
  team: string;
  location: string;
  workplace: string;
  type: string;
  pay: string;
  /** ISO date */
  closes: string;
  featured?: boolean;
  summary: string;
  about: string[];
  todo: string[];
  looking: string[];
  offer: string[];
  questions: string[];
};

export const ROLES: Role[] = [
  {
    slug: 'sales-manager',
    hero: { src: heroRoleSales, alt: 'Two businessmen shaking hands across a meeting table' }, // Vitaly Gariev: https://unsplash.com/photos/lZXX-QVdyXY
    title: 'Sales Manager',
    team: 'Sales',
    location: 'Dubai, UAE',
    workplace: 'Hybrid',
    type: 'Full-time',
    pay: 'AED 18,000 to 26,000 a month, plus commission',
    closes: '2026-12-15',
    featured: true,
    summary: "Own new-business growth for IGG's managed IT, cybersecurity and cloud services across Dubai, from first conversation to signed MSA.",
    about: [
      'IGG Technology helps enterprises across India, the Middle East, the UK and North America run secure, always-on infrastructure. Our managed IT, cybersecurity, cloud and AI-governance practices are growing fast in the Gulf, and we need a Sales Manager who can turn that momentum into a repeatable pipeline.',
      'You will own the full sales cycle for mid-market and enterprise accounts in the UAE and Saudi Arabia: prospecting, discovery, solution shaping with our pre-sales engineers, commercial negotiation and hand-over to delivery. You report to the Chief Revenue Officer and work closely with the Dubai leadership team.',
    ],
    todo: [
      'Build and manage a qualified pipeline of managed IT, SOC and cybersecurity, cloud migration and OT security opportunities in the UAE and KSA.',
      'Run discovery and executive workshops with CIOs, CISOs and Heads of Infrastructure; translate business risk into IGG service proposals.',
      'Lead RFP and RFI responses together with pre-sales and delivery, and own pricing, margin and contract negotiation through to signature.',
      'Grow existing accounts: renewals, upsell of additional service lines and quarterly business reviews.',
      'Develop channel and vendor relationships (Microsoft, Fortinet, Palo Alto, AWS, Azure) to co-sell and generate referrals.',
      'Keep CRM accurate and forecast monthly with a 90-day rolling view; report on pipeline health, win rates and cycle time.',
      'Represent IGG at GITEX, Black Hat MEA and regional industry events.',
    ],
    looking: [
      '6+ years of B2B technology sales, with at least 3 years selling managed services, cybersecurity or cloud solutions in the GCC.',
      'Proven record of closing annual contracts of AED 500k+ and hitting a quota of AED 5M+ per year.',
      'Strong network of enterprise IT and security decision-makers in the UAE; KSA coverage is a plus.',
      'Comfortable discussing SOC and SIEM, endpoint security, network, Microsoft 365 and Azure or AWS at a solution level.',
      'Excellent written and spoken English; Arabic or Hindi is an advantage.',
      'Disciplined use of CRM and a consultative, MEDDIC-style sales approach.',
      'UAE driving licence and willingness to travel across the GCC (around 25%).',
    ],
    offer: [
      'Competitive base salary with uncapped commission and quarterly accelerators.',
      'UAE employment visa, medical insurance for you and dependants, and annual flight allowance.',
      'Hybrid working from our Dubai office with flexible hours around client meetings.',
      'Vendor certifications and sales training funded by IGG.',
      'A clear path to Regional Sales Director as the Gulf business scales.',
    ],
    questions: [
      'Which managed services or cybersecurity deals have you closed in the GCC in the last two years? (Deal size and customer segment)',
      'What was your annual quota and attainment for the last two years?',
      'Are you currently based in the UAE, and what is your notice period?',
    ],
  },
];

export const roleBySlug = (slug: string) => ROLES.find((r) => r.slug === slug);

export const APPLY = {
  id: 'apply',
  title: 'Apply for this role',
  copy: 'Only your name and email are required. Attach a resume and answer the questions below to help us fast-track your application.',
  consent: 'By submitting, you consent to IGG Technology storing your details for recruitment purposes.',
  eeo: 'IGG Technology is an equal opportunity employer. We consider all qualified applicants without regard to race, religion, gender, age, disability or any other protected status.',
};
