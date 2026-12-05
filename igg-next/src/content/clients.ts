// Our clientele page. The logos are the old site's, now served from /public/clients.
// The lede is IGG's own line from the homepage ("Trusted by banks, financial institutions and enterprises...").

import { heroClientele } from './photos';

const LOGO = (f: string) => `/clients/${f}`;

export const CLIENTS_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/bUrSlxPXxfo */
  hero: { src: heroClientele, alt: 'Two consultants smiling as they talk a client through a proposal', pos: 'center 12%' },
  title: 'Trusted by enterprises across industries',
  lede: 'Banks and enterprises across the GCC run, secure and modernise their IT with IGG.',
  description: 'Banks, financial institutions and enterprises across the GCC run, secure and modernise their IT with IGG.',
  logosTitle: 'Some of the organisations we work with',
};

export const CLIENT_LOGOS = [
  { name: 'Ruya Bank', logo: LOGO('ruya-bank.webp') },
  { name: 'FII Institute', logo: LOGO('fii-institute.webp') },
  { name: 'Alraedah Finance', logo: LOGO('alraedah-finance.webp') },
  { name: 'Fractal', logo: LOGO('fractal.webp') },
  { name: 'Pemo', logo: LOGO('pemo.webp') },
  { name: 'Tabadulat', logo: LOGO('tabadulat.webp') },
  { name: 'AGT NextGen', logo: LOGO('agt-nextgen.webp') },
  { name: 'Centre Systems Group', logo: LOGO('centre-systems-group.webp') },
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
