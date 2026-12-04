// Site-wide content shared by every page: navigation, contact details, footer.

export const LOGO = {
  // Still served from the current site. Copy both into /public before launch.
  white: 'https://iggtechnology.com/supabase/storage/v1/object/public/media/brand/2026/09/b9b4eb24-igg-technology-llc-white.png',
  color: 'https://iggtechnology.com/supabase/storage/v1/object/public/media/brand/2026/09/06520a01-igg-technology-llc-no-bg.png',
  // intrinsic aspect ratio of the artwork (width / height)
  ratio: 120 / 47,
};

export const CONTACT = {
  email: 'consult@iggtechnology.com',
  phone: '+97 15055 92250',
  phoneHref: 'tel:+971505592250',
  linkedin: 'https://www.linkedin.com/showcase/igg-technology-llc/',
  address: ['IGG Technology L.L.C', 'Office No. C1802-88, Business Bay', 'Dubai, United Arab Emirates'],
  /* Google Maps link for the footer's "Get directions". Empty until IGG sends a map pin: the address names no
     building, and a search for the company name finds other businesses. The link shows once this is filled in. */
  mapUrl: '',
};

/* shown with the seal in the footer and on the Why IGG board */
export const CERTIFICATION = { label: 'ISO/IEC 27001:2022 certified', href: '/about#certifications' };

export type NavLink = { href: string; title: string; text: string };
export type NavGroup = { label: string; links: NavLink[] };

export const NAV: (NavGroup | { label: string; href: string })[] = [
  {
    label: 'What we do',
    links: [
      { href: '/services', title: 'Services', text: 'Managed IT, cybersecurity, cloud, AI & data' },
      { href: '/intelligence-layer', title: 'Intelligence Layer', text: 'The proprietary AI overlay above every service' },
      { href: '/ai-products', title: 'AI Products', text: 'IGG Labs.ai: governed enterprise AI' },
    ],
  },
  { label: 'Case studies', href: '/case-studies' },
  {
    label: 'Partners',
    links: [
      { href: '/oem-partners', title: 'OEM partners', text: '30 partnerships, one accountable partner' },
      { href: '/client-logos', title: 'Our clientele', text: 'Enterprises across the GCC' },
    ],
  },
  {
    label: 'Company',
    links: [
      { href: '/about', title: 'About IGG', text: 'Purpose, values and the EPIC philosophy' },
      { href: '/about#leadership', title: 'Leadership', text: 'Built by practitioners' },
      { href: '/about#certifications', title: 'Certifications', text: 'ISO/IEC 27001:2022' },
      { href: '/insights', title: 'Insights', text: 'Field notes from our engineers' },
      { href: '/careers', title: 'Careers', text: 'Build the systems enterprises run on' },
    ],
  },
];

export const MOBILE_NAV = [
  { href: '/services', label: 'Services' },
  { href: '/intelligence-layer', label: 'Intelligence Layer' },
  { href: '/ai-products', label: 'AI Products' },
  { href: '/case-studies', label: 'Case studies' },
  { href: '/oem-partners', label: 'OEM partners' },
  { href: '/client-logos', label: 'Our clientele' },
  { href: '/about', label: 'About IGG' },
  { href: '/careers', label: 'Careers' },
];

export const FOOTER_COLS = [
  {
    title: 'What we do',
    links: [
      { href: '/services', label: 'Services' },
      { href: '/intelligence-layer', label: 'Intelligence Layer' },
      { href: '/ai-products', label: 'AI Products' },
      { href: '/case-studies', label: 'Case studies' },
    ],
  },
  {
    title: 'Partners and clients',
    links: [
      { href: '/oem-partners', label: 'OEM partners' },
      { href: '/client-logos', label: 'Our clientele' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About IGG' },
      { href: '/about#leadership', label: 'Leadership' },
      { href: '/about#certifications', label: 'Certifications' },
      { href: '/insights', label: 'Insights' },
      { href: '/careers', label: 'Careers' },
    ],
  },
];
