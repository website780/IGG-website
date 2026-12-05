// About page copy, from IGG's old About page. Headings joined into single sentences; the leadership
// lines reworded from "Former X & Y" into plain sentences. The portraits are the old site's, now served from /public/team.

const PHOTO = (f: string) => `/team/${f}`;

export const ABOUT_PAGE = {
  title: 'Turning enterprise complexity into strategic clarity',
  lede: 'We bring fragmented technology together into one coherent ecosystem that moves ambitious businesses forward.',
  description: 'We founded IGG to solve a real industry challenge: transforming fragmented technology into one coherent, accessible ecosystem that drives ambitious businesses forward.',
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/5V6KbvRcnV8 */
  hero: { src: '/photos/hero-about.webp', alt: 'A team in conversation round a table in a high-rise office with the city behind them' },
};

export const PURPOSE = {
  id: 'purpose',
  title: 'Beyond the technology, we are driven by purpose',
  copy: [
    'IGG exists to give back to the community and open doors for the next generation of IT talent, combining enterprise excellence with real-world opportunity.',
    'From our office in Business Bay, Dubai, we run managed IT, cybersecurity, cloud, data and AI for banks, financial institutions and enterprises across the GCC.',
  ],
  facts: [
    { value: '30', label: 'OEM partnerships across infrastructure, cloud, security and data' },
    { value: '24x7', label: 'Security and network operations, run from our SOC and NOC' },
    { value: 'ISO 27001', label: 'Certified information security management, independently audited' },
    { value: '7', label: 'Practice areas, from the workplace to the data centre and cloud' },
  ],
};

export const VALUES = {
  id: 'values',
  title: 'The EPIC philosophy',
  copy: 'Elevate, People, Infinite, Own the Code: the four values behind how we work with clients and with each other.',
  items: [
    { letter: 'E', title: 'Elevate the Client', text: 'We measure our success by the value we create for our clients.' },
    { letter: 'P', title: 'People at the Core', text: 'We put people first: our clients, our teams, and the relationships we build.' },
    { letter: 'I', title: 'Infinite Upgrade', text: 'We never settle. We keep learning, improving, and raising the bar.' },
    { letter: 'C', title: 'Own the Code', text: 'We take ownership of our work, our commitments, and the outcomes we create.' },
  ],
};

export type Leader = { name: string; role: string; past: string; focus?: string[]; photo: string; bio?: string };

export const LEADERSHIP: { id: string; title: string; copy: string; team: Leader[]; advisoryTitle: string; advisory: Leader[] } = {
  id: 'leadership',
  title: 'Built by practitioners, designed for enterprise',
  copy: "Our leadership team has operated on the buyer's side of enterprise IT, scaling startups to multi-billion-dollar enterprises and serving clients across 16+ global locations.",
  team: [
    { name: 'Yusuf Laxmidhar', role: 'Co-founder and Managing Director', past: 'Formerly Global Sales Leader, Distribution', focus: ['Business development', 'Global sales'], photo: PHOTO('yusuf-laxmidhar.webp') },
    { name: 'Aliasgar Rajkotwala', role: 'Co-founder and CEO', past: 'Formerly CISO and CIO at Fractal and DirectI Group', focus: ['Cybersecurity', 'AI'], photo: PHOTO('aliasgar-rajkotwala.webp') },
    { name: 'Abizer Bharmal', role: 'Chief Operations Officer', past: 'Formerly at Inspira and NTT', focus: ['Private cloud', 'On-premise', 'Infrastructure'], photo: PHOTO('abizer-bharmal.webp') },
    // named "Gorbachev Anthony" on the old About page and "Anthony Gorbachev" on its case studies: confirm with IGG
    { name: 'Gorbachev Anthony', role: 'Chief Technology Officer', past: 'Formerly at DirectI and Newfold Group', focus: ['Network', 'Cloud', 'Cybersecurity'], photo: PHOTO('gorbachev-anthony.webp') },
    { name: 'Moiz Ghadiali', role: 'Chief Innovation Officer', past: 'Formerly at Mettler Toledo and Armstrong Dematic', focus: ['OT', 'Innovation', 'Digital transformation'], photo: PHOTO('moiz-ghadiali.webp') },
    { name: 'Viral Shah', role: 'Chief Platform Officer', past: 'Formerly at SymphonyAI and Fractal', photo: PHOTO('viral-shah.webp') },
  ],
  advisoryTitle: 'Advisory board',
  advisory: [
    {
      name: 'Naushad Shaikh', role: 'Chief Financial Officer, Advisory', past: '',
      bio: '25 years in strategic finance across technology, FMCG and media. Raised $600M+ in equity and $100M+ in debt, and led 15+ cross-border M&A transactions.',
      photo: PHOTO('naushad.webp'),
    },
    {
      name: 'Amit Pandey', role: 'Chief Data Officer, Advisory', past: '',
      bio: 'Data science and AI leader in deep learning, generative AI, computer vision and NLP, with expertise across data engineering, cloud and emerging technologies.',
      photo: PHOTO('amit-pandey.webp'),
    },
  ],
};

export const CERTS = {
  id: 'certifications',
  title: 'Certified processes and audited controls',
  copy: 'IGG operates under internationally recognised management systems for information security, quality, service delivery and business continuity, independently audited and continuously improved.',
  items: [
    {
      code: 'ISO/IEC 27001:2022',
      name: 'Information security management',
      scope: 'Risk-based controls protecting client data across our SOC, cloud and managed service operations.',
    },
  ],
  note: 'Certificates and scope statements are available on request.',
  request: { label: 'Request our certificates', href: '/contact?interest=Other&topic=certificates' },
};

export const ABOUT_CTA = {
  title: 'Proven experience from leaders who have navigated your journey',
  copy: 'Our leaders have run IT, security and infrastructure for multi-billion-dollar enterprises.',
};
