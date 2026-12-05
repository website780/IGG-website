// Contact page copy. The title, lede, form fields, button and response promise are IGG's own, from the
// old Contact page; the three "what happens next" steps are new and need IGG's sign-off.
import { CONTACT } from './site';
import { heroContactCall } from './photos';

export const CONTACT_PAGE = {
  /* hero photo by bruce mars, free under the Unsplash licence: https://unsplash.com/photos/8YG31Xn4dSw */
  hero: { src: heroContactCall, alt: 'A man smiling as he takes a call at his desk', pos: '58% 0%' },
  title: "Let's align your IT with business outcomes",
  lede: 'A member of our leadership team replies within one business day.',
  description: 'Tell us about your environment. A member of our leadership team will respond within one business day.',
  stepsTitle: 'What happens after you send it',
  steps: [
    { title: 'A leader replies within one business day', text: 'Someone from our leadership team reads what you send and answers it themselves.' },
    { title: 'We look at what you run today', text: 'A working call on your environment, where it hurts and what the business needs from it.' },
    { title: 'You get a plan you can act on', text: 'Scope, service levels and the outcomes we will report against, in writing.' },
  ],
};

/*
 * The areas of interest, as on the old form. `slug` lets other pages open the form with one already chosen:
 * /contact?interest=cybersecurity (the service anchors), or the label itself (?interest=Other).
 */
export const INTERESTS = [
  { slug: 'managed-it', label: 'Managed IT & Network Services' },
  { slug: 'cybersecurity', label: 'Cybersecurity' },
  { slug: 'cloud', label: 'Cloud Services' },
  { slug: 'ai-data', label: 'AI & Data Governance' },
  { slug: 'ot', label: 'Industrial & OT Solutions' },
  { slug: 'ai-products', label: 'AI Products' },
  { slug: 'smart-search', label: 'Smart Search' },
  { slug: 'other', label: 'Other' },
];

/* messages a link can prefill: /contact?topic=certificates */
export const TOPICS: Record<string, string> = {
  certificates: "Please send us IGG's ISO/IEC 27001:2022 certificate and its scope statement.",
  demo: 'We would like a demo of the IGG Labs AI products.',
};

export const CONTACT_FORM = {
  title: 'Tell us about your environment',
  button: 'Send request',
  note: 'We respond within one business day.',
};

export const CONTACT_WAYS = {
  title: 'Or reach us directly',
  items: [
    { label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}`, text: 'For new projects, questions and anything else.' },
    { label: 'Phone', value: CONTACT.phone, href: CONTACT.phoneHref, text: 'Speak with our team at our office in Business Bay.' },
    { label: 'Office', value: CONTACT.address[1], href: '', text: `${CONTACT.address[0]}, ${CONTACT.address[2]}` },
    // the old site says IST; the office is in Dubai (GST). Confirm with IGG before launch.
    { label: 'Hours', value: 'Monday to Friday', href: '', text: '9:00 to 18:00 IST' },
  ],
  linkedin: { label: 'Follow IGG on LinkedIn', href: CONTACT.linkedin },
};

export const CONTACT_ROUTES = {
  title: 'Looking for something else?',
  items: [
    { title: 'Join the team', text: 'Open roles in Dubai, and how we hire.', href: '/careers', link: 'See open roles' },
    { title: 'Technology partners', text: 'The 30 OEMs we hold partnerships with, from infrastructure to data.', href: '/oem-partners', link: 'See our partners' },
    { title: 'See the work first', text: 'How we run security, cloud and data for banks in the GCC.', href: '/case-studies', link: 'Read case studies' },
  ],
};
