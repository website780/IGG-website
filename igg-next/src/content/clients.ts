// Our clientele page. The logos are still served from the current site; copy them into /public before launch.
// The lede is IGG's own line from the homepage ("Trusted by banks, financial institutions and enterprises...").

const OLD = 'https://iggtechnology.com';
const UPLOADS = `${OLD}/supabase/storage/v1/object/public/media/uploads/2026/09`;

export const CLIENTS_PAGE = {
  title: 'Trusted by enterprises across industries',
  lede: 'Banks, financial institutions and enterprises across the GCC run, secure and modernise their IT with IGG.',
  logosTitle: 'Some of the organisations we work with',
};

export const CLIENT_LOGOS = [
  { name: 'Ruya Bank', logo: `${OLD}/clients/ruya-bank.png` },
  { name: 'FII Institute', logo: `${OLD}/clients/fii-institute.png` },
  { name: 'Alraedah Finance', logo: `${OLD}/clients/alraedah-finance.png` },
  { name: 'Fractal', logo: `${UPLOADS}/964fe428-xxl_fracal_detail.jpg` },
  { name: 'Pemo', logo: `${OLD}/clients/pemo.png` },
  { name: 'Tabadulat', logo: `${UPLOADS}/6180f448-tabadulat-logo.jpg` },
  { name: 'AGT NextGen', logo: `${OLD}/clients/agt-nextgen.png` },
  { name: 'Centre Systems Group', logo: `${OLD}/clients/centre-systems-group.png` },
];

export const CLIENTS_WORK = {
  title: 'What that work looks like',
  copy: 'Some clients ask us to keep their names private, so these case studies describe them in general terms, with the figures in full.',
};

export const CLIENTS_CTA = {
  title: 'Join the enterprises that run on IGG',
  copy: 'Tell us about your environment. A member of our leadership team will respond within one business day.',
  button: { label: 'Talk to us', href: '/contact' },
};
