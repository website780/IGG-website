// OEM partners page copy, from IGG's old OEM partners page, grouped as that page groups them.
// Logos and their proportions come from the homepage list (home.ts PARTNERS); files are in /public/partners.
import { PARTNERS, type Partner } from './home';
import { heroOemPartners } from './photos';

const BY_NAME = new Map(PARTNERS.groups.flatMap((g) => g.items).map((p) => [p.name, p]));
const pick = (names: string[]): Partner[] =>
  names.map((n) => {
    const p = BY_NAME.get(n);
    if (!p) throw new Error(`Unknown partner: ${n}`);
    return p;
  });

export const PARTNERS_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/9TF9pMrCFMo */
  hero: { src: heroOemPartners, alt: 'Two women shaking hands across a desk' },
  title: 'Best-of-breed technology, one accountable partner',
  lede: 'Certified across the leading OEMs, with vendor-neutral advice and one accountable team.',
  description: 'IGG holds partnerships and certifications across the leading OEMs in infrastructure, cloud, cybersecurity, data protection and enterprise platforms, so you get vendor-neutral advice and single-point accountability.',
};

export type Ecosystem = { id: string; nav: string; title: string; text: string; items: Partner[] };

export const ECOSYSTEMS: Ecosystem[] = [
  {
    id: 'infrastructure', nav: 'Infrastructure', title: 'Infrastructure and networking',
    text: 'Servers, storage, hyper-converged and network platforms we design, deploy and operate.',
    items: pick(['Dell Technologies', 'Hewlett Packard Enterprise', 'Lenovo', 'Cisco', 'HPE Aruba Networking', 'Nutanix', 'VMware by Broadcom', 'NetApp']),
  },
  {
    id: 'cloud', nav: 'Cloud', title: 'Cloud platforms',
    text: 'Public, hybrid and multi-cloud foundations with governance built in.',
    items: pick(['Microsoft', 'Amazon Web Services', 'Microsoft Azure', 'Google Cloud', 'Red Hat', 'Oracle']),
  },
  {
    id: 'cybersecurity', nav: 'Cybersecurity', title: 'Cybersecurity',
    text: 'Zero Trust, endpoint, identity, network and exposure-management platforms behind our SOC.',
    items: pick(['Fortinet', 'Palo Alto Networks', 'CrowdStrike', 'SentinelOne', 'CyberArk', 'Zscaler', 'Tenable', 'Qualys']),
  },
  {
    id: 'data-protection', nav: 'Data protection', title: 'Data protection and resilience',
    text: 'Backup, recovery and immutable storage for business continuity.',
    items: pick(['Veeam', 'Rubrik']),
  },
  {
    id: 'enterprise-platforms', nav: 'Enterprise platforms', title: 'Enterprise platforms and data',
    text: 'Service management, ERP, CRM, DevOps and data platforms we integrate and modernise.',
    items: pick(['ServiceNow', 'SAP', 'Salesforce', 'GitHub', 'Databricks']),
  },
];

export const BANKING = {
  id: 'banking',
  nav: 'Banking platform',
  title: 'A core banking platform partner as well',
  text: 'For banks and financial institutions, IGG is a licensed core banking partner, so the platform and the infrastructure it runs on can come from one team.',
  partner: pick(['ITSS'])[0],
  role: 'Core banking licence and implementation partner',
};

export const PARTNER_FIGURES = [
  { value: '30', label: 'OEM partnerships' },
  { value: String(ECOSYSTEMS.length), label: 'Technology ecosystems' },
  { value: '1', label: 'Core banking platform' },
];

export const PARTNERS_CTA = {
  title: 'Need a specific OEM certification or licence programme?',
  copy: 'We procure, deploy and manage across all of these ecosystems. Tell us what your environment runs on.',
  button: { label: 'Talk to us', href: '/contact' },
};

/* logos sized to a common area rather than a common height, so wide wordmarks and compact marks read alike */
export function logoSize(p: Partner, area = 3000, hMax = 42, wMax = 150) {
  const s = p.s ?? 1;
  let h = Math.min(hMax * Math.sqrt(Math.max(1, s)), Math.sqrt((area * s) / p.ar));
  if (h * p.ar > wMax) h = wMax / p.ar;
  return { h: Math.round(h * 10) / 10, w: Math.round(h * p.ar) };
}
