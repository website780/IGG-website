// AI Products page copy, from IGG's old AI Products page (IGG Labs.ai). The category labels are new.

import { heroAiSuite } from './photos';

export const PRODUCTS_PAGE = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/R-Yf_r0tGzc */
  hero: { src: heroAiSuite, alt: 'A man working at his laptop in a bright office, with a colleague at her desk behind him', pos: '64% 16%' },
  title: 'Governed, secure enterprise AI, ready to deploy',
  lede: 'IGG Labs.ai gives enterprises visibility, governance and practical AI across infrastructure, data and content.',
  description: 'IGG Labs.ai is a product suite that gives enterprises visibility, governance and practical AI capability across infrastructure, data and content.',
  demo: { label: 'Book a demo', href: '/contact?interest=ai-products&topic=demo' },
};

export type Product = { id: string; name: string; kind: string; text: string; features: string[] };

export const PRODUCTS = {
  id: 'products',
  title: 'Six products on one governed platform',
  copy: 'Every product runs through AI-Gate, so access, data-loss controls and the audit trail are the same wherever AI is used.',
  items: [
    {
      id: 'ai-gate', name: 'AI-Gate', kind: 'Governance',
      text: 'Unified governance, security and visibility for enterprise AI.',
      features: ['Policy-driven access to models and tools', 'Prompt and data-loss controls', 'Usage analytics and audit trail'],
    },
    {
      id: 'ai-genesis', name: 'AI-Genesis', kind: 'Enterprise chat',
      text: 'Governed enterprise interface for secure AI.',
      features: ['Enterprise chat over approved models', 'Role-based knowledge access', 'Full governance via AI-Gate'],
    },
    {
      id: 'smart-search', name: 'Smart Search', kind: 'Knowledge',
      text: 'Find organisational insights instantly across content.',
      features: ['Contextual semantic search', 'Connectors for OneDrive, SharePoint, archives and databases', 'Interactive document AI agent'],
    },
    {
      id: 'data-weaver', name: 'Data Weaver', kind: 'Analytics',
      text: 'Natural language query to visual insights.',
      features: ['Ask questions in plain English', 'Auto-generated charts and dashboards', 'Connects to warehouses and apps'],
    },
    {
      id: 'ai-sense', name: 'AI-Sense', kind: 'Infrastructure',
      text: 'Unified infrastructure monitoring and anomaly analysis.',
      features: ['Cross-stack telemetry', 'Anomaly detection and root-cause hints', 'Predictive maintenance signals'],
    },
    {
      id: 'ai-vision', name: 'AI-Vision', kind: 'Computer vision',
      text: 'Real-time computer vision and image recognition.',
      features: ['CCTV analytics', 'Object, PPE and intrusion detection', 'Edge deployment'],
    },
  ] as Product[],
};

/* the first section under the photo: AI-Genesis, with what AI-Gate does to every exchange (from the product facts above) */
export const GENESIS = {
  id: 'ai-genesis-spotlight',
  title: 'Enterprise chat where AI-Gate governs every exchange',
  copy: [
    'AI-Genesis gives your teams chat over the models you approve, answering from the knowledge each role is allowed to see.',
    'Every question passes through AI-Gate first, which applies your access policy, masks sensitive data before the model sees it and records the exchange in the audit trail.',
  ],
};

export const SPOTLIGHT = {
  id: 'smart-search-spotlight',
  title: 'Search and document chat over what your team already has',
  copy: [
    'Smart Search understands intent and concepts rather than keywords, so it finds the exact detail in a past proposal, and its document agent turns what it finds into a precise answer in real time.',
  ],
  connectors: ['OneDrive', 'SharePoint', 'Proposal archives', 'Internal databases'],
};

export const PRODUCTS_CTA = {
  title: 'See the IGG Labs suite in action',
  copy: 'Book a 30-minute walkthrough tailored to your data and security posture.',
};
